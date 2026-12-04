import { env, pipeline } from '@huggingface/transformers';

// Always fetch quantized ONNX weights from Hugging Face and store permanently in browser Cache API
env.allowLocalModels = false;
env.useBrowserCache = true;

const MODEL_ID = 'Mustanad/whisper-base-ar-quran-onnx';

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{ text?: string } | Array<{ text?: string }>>;

let recognizerPromise: Promise<AsrPipeline> | null = null;
const fileProgressMap = new Map<string, { loaded: number; total: number }>();

type WorkerInboundMessage =
  | { type: 'load' }
  | { type: 'transcribe'; requestId: number; audio: Float32Array };

function computeAggregateProgress(): number {
  let totalLoaded = 0;
  let totalBytes = 0;
  for (const entry of fileProgressMap.values()) {
    totalLoaded += entry.loaded;
    totalBytes += entry.total;
  }
  if (totalBytes <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((totalLoaded / totalBytes) * 100)));
}

async function ensureRecognizer(): Promise<AsrPipeline> {
  if (recognizerPromise) return recognizerPromise;

  recognizerPromise = (async () => {
    const asr = await pipeline('automatic-speech-recognition', MODEL_ID, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (info: Record<string, unknown>) => {
        const status = typeof info.status === 'string' ? info.status : '';
        const file = typeof info.file === 'string' ? info.file : 'model';
        if (status === 'progress' || status === 'done') {
          const loaded = typeof info.loaded === 'number' ? info.loaded : 0;
          const total = typeof info.total === 'number' ? info.total : loaded;
          if (total > 0) {
            fileProgressMap.set(file, { loaded, total });
          }
          const aggregate = computeAggregateProgress();
          const directProgress =
            typeof info.progress === 'number' ? Math.round(info.progress) : aggregate;
          self.postMessage({
            type: 'progress',
            progress: aggregate > 0 ? aggregate : directProgress,
            file,
          });
        }
      },
    });
    return asr as unknown as AsrPipeline;
  })();

  try {
    const loaded = await recognizerPromise;
    self.postMessage({ type: 'ready' });
    return loaded;
  } catch (err) {
    recognizerPromise = null;
    throw err;
  }
}

self.addEventListener('message', async (event: MessageEvent<WorkerInboundMessage>) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'load') {
    try {
      await ensureRecognizer();
    } catch (err) {
      self.postMessage({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Gagal mengunduh model Tarteel Whisper ONNX di browser.',
      });
    }
    return;
  }

  if (msg.type === 'transcribe') {
    try {
      const recognizer = await ensureRecognizer();
      const output = await recognizer(msg.audio);
      const rawText = Array.isArray(output) ? output[0]?.text ?? '' : output?.text ?? '';
      self.postMessage({
        type: 'result',
        requestId: msg.requestId,
        text: rawText.trim(),
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        requestId: msg.requestId,
        message:
          err instanceof Error
            ? err.message
            : 'Gagal memproses rekaman bacaan secara lokal.',
      });
    }
  }
});
