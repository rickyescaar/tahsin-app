import type { AchievementDefinition, IqroLevel, IqroTile, MakhrajZone } from '../types/iqro';

export const MAKHRAJ_ZONES: Record<
  MakhrajZone,
  {
    arabicName: string;
    indonesianName: string;
    summary: string;
    pinX: number; // % coordinate on makhraj_vocal_diagram
    pinY: number;
    colorClass: string;
  }
> = {
  'al-halq': {
    arabicName: 'الحلق',
    indonesianName: 'Tenggorokan (Al-Halq)',
    summary: 'Suara keluar dari pangkal, tengah, atau ujung tenggorokan.',
    pinX: 55,
    pinY: 74,
    colorClass: 'bg-[#0D6E52]',
  },
  'al-lisan': {
    arabicName: 'اللسان',
    indonesianName: 'Lidah (Al-Lisan)',
    summary: 'Suara dibentuk oleh pangkal, tengah, tepi, atau ujung lidah menyentuh langit-langit/gigi.',
    pinX: 40,
    pinY: 51,
    colorClass: 'bg-[#0284C7]',
  },
  'asy-syafatan': {
    arabicName: 'الشفتان',
    indonesianName: 'Kedua Bibir (Asy-Syafatan)',
    summary: 'Suara dibentuk dengan merapatkan kedua bibir atau membulatkannya.',
    pinX: 27,
    pinY: 50,
    colorClass: 'bg-[#B47B17]',
  },
  'al-jauf': {
    arabicName: 'الجوف',
    indonesianName: 'Rongga Mulut & Tenggorokan (Al-Jauf)',
    summary: 'Bunyi vokal panjang (Mad) yang mengalir bebas melalui rongga mulut.',
    pinX: 43,
    pinY: 40,
    colorClass: 'bg-[#0F766E]',
  },
  'al-khaisyum': {
    arabicName: 'الخيشوم',
    indonesianName: 'Rongga Hidung (Al-Khaisyum)',
    summary: 'Bunyi dengung (Ghunnah) yang dialirkan melalui pangkal hidung selama 2 harakat.',
    pinX: 37,
    pinY: 28,
    colorClass: 'bg-[#7C3AED]',
  },
};

function tile(
  id: string,
  arabic: string,
  transliteration: string,
  letterName: string,
  makhrajZone: MakhrajZone,
  makhrajLabel: string,
  pronunciationTip: string,
  beginnerWarning: string,
  harakatRule: string,
  ttsText?: string
): IqroTile {
  return {
    id,
    arabic,
    transliteration,
    letterName,
    makhrajZone,
    makhrajLabel,
    pronunciationTip,
    beginnerWarning,
    harakatRule,
    ttsText: ttsText ?? arabic,
  };
}

export const IQRO_LEVELS: IqroLevel[] = [
  // ==========================================
  // IQRO' JILID 1
  // ==========================================
  {
    level: 1,
    title: 'Jilid 1',
    subtitle: 'Huruf Hijaiyah Tunggal Berharakat Fathah',
    summary: 'Pengenalan 28 huruf Hijaiyah terpisah dengan bunyi vokal pendek "a" (Fathah), dibaca cepat, jelas, dan tidak dipanjangkan.',
    examTimeLimitSeconds: 120,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'اَ  —  بَ',
        topicTitle: 'Pengenalan Alif (A) dan Ba (Ba)',
        instruction: 'Baca langsung dengan suara pendek dan tegas: A — Ba. Jangan dieja ("Alif fathah A").',
        rows: [
          [
            tile('1-1-1', 'اَ', 'a', 'Alif (Hamzah)', 'al-halq', 'Pangkal tenggorokan (Aqshal Halq)', 'Buka mulut alami dengan suara "a" yang bersih dan pendek dari pangkal tenggorokan.', 'Jangan dipanjangkan menjadi "aa" atau terdengar sengau ke hidung.', 'Fathah (1 harakat pendek)'),
            tile('1-1-2', 'بَ', 'ba', 'Ba', 'asy-syafatan', 'Kedua bibir dirapatkan', 'Rapatkan bibir atas dan bawah dengan lembut lalu lepaskan mantap berbunyi "ba".', 'Jangan mengembuskan napas berlebihan seperti bunyi "pa".', 'Fathah (1 harakat pendek)'),
            tile('1-1-3', 'اَ بَ', 'a - ba', 'Alif + Ba', 'asy-syafatan', 'Tenggorokan ke kedua bibir', 'Sambungkan ritme ketukan secara teratur: a (1 ketuk), ba (1 ketuk).', 'Jangan berhenti terlalu lama atau memanjangkan huruf pertama.', 'Dua Fathah pendek berturut-turut'),
          ],
          [
            tile('1-1-4', 'بَ اَ', 'ba - a', 'Ba + Alif', 'asy-syafatan', 'Kedua bibir ke pangkal tenggorokan', 'Ucapkan "ba" lalu segera buka mulut mengucapkan "a" yang tegas.', 'Hindari menyambungkan menjadi "baa".', 'Fathah pendek 1-1 ketukan'),
            tile('1-1-5', 'اَ بَ اَ', 'a - ba - a', 'Alif + Ba + Alif', 'al-halq', 'Tenggorokan & kedua bibir', 'Jaga tempo seragam untuk ketiga huruf tanpa jeda panjang.', 'Pastikan huruf terakhir tidak dibaca panjang.', 'Tiga Fathah pendek'),
            tile('1-1-6', 'بَ اَ بَ', 'ba - a - ba', 'Ba + Alif + Ba', 'asy-syafatan', 'Kedua bibir & tenggorokan', 'Latih ketepatan perpindahan bibir rapat ke terbuka lalu rapat kembali.', 'Jaga kejelasan suara "a" di tengah.', 'Tiga Fathah pendek'),
          ],
          [
            tile('1-1-7', 'اَ اَ بَ', 'a - a - ba', 'Alif + Alif + Ba', 'al-halq', 'Pangkal tenggorokan ke bibir', 'Baca putus pendek: a - a - ba, jangan digabung jadi "aa".', 'Hindari memanjangkan dua Alif pertama.', 'Latihan ritme pendek'),
            tile('1-1-8', 'بَ بَ اَ', 'ba - ba - a', 'Ba + Ba + Alif', 'asy-syafatan', 'Bibir berulang ke tenggorokan', 'Ucapkan dua kali "ba" ringan lalu buka mulut "a".', 'Jangan terlalu berat menekan bibir.', 'Latihan ritme pendek'),
            tile('1-1-9', 'اَ بَ بَ', 'a - ba - ba', 'Alif + Ba + Ba', 'asy-syafatan', 'Tenggorokan ke bibir berulang', 'Tegas 1 ketuk setiap huruf: a - ba - ba.', 'Pastikan huruf akhir tetap pendek.', 'Latihan ritme pendek'),
          ],
          [
            tile('1-1-10', 'بَ اَ اَ', 'ba - a - a', 'Ba + Alif + Alif', 'asy-syafatan', 'Bibir ke pangkal tenggorokan berulang', 'Baca jelas pendek: ba - a - a tanpa menyeret dua huruf akhir.', 'Jangan menyambungkan dua Alif menjadi "aa".', 'Latihan pengulangan Fathah'),
            tile('1-1-11', 'بَ بَ بَ', 'ba - ba - ba', 'Ba + Ba + Ba', 'asy-syafatan', 'Kedua bibir berulang 3×', 'Rapatkan kedua bibir ringan tiga kali dengan tempo teratur.', 'Jangan terdengar berat seperti "pa".', 'Latihan pengulangan Fathah'),
            tile('1-1-12', 'اَ اَ اَ', 'a - a - a', 'Alif + Alif + Alif', 'al-halq', 'Pangkal tenggorokan 3×', 'Putus pendek dan bersih: a - a - a.', 'Hindari memanjangkan menjadi "aaa".', 'Latihan pengulangan Fathah'),
          ],
          [
            tile('1-1-13', 'بَ اَ', 'ba - a', 'Ba + Alif cepat', 'asy-syafatan', 'Bibir ke pangkal tenggorokan', 'Baca tegas pendek dua ketukan: ba - a tanpa ragu.', 'Jangan memanjangkan huruf Alif di akhir.', 'Latihan cepat 2 huruf'),
            tile('1-1-14', 'اَ بَ', 'a - ba', 'Alif + Ba cepat', 'al-halq', 'Pangkal tenggorokan ke bibir', 'Baca lancar kanan ke kiri: a - ba dengan ritme mantap.', 'Pastikan tiap huruf tepat 1 harakat.', 'Latihan cepat 2 huruf'),
            tile('1-1-15', 'بَ بَ', 'ba - ba', 'Dua Ba pendek', 'asy-syafatan', 'Kedua bibir berulang', 'Rapatkan kedua bibir dua kali ringan: ba - ba.', 'Jangan ditahan seperti tasydid.', 'Latihan cepat 2 huruf'),
          ],
          [
            tile('1-1-16', 'اَ اَ', 'a - a', 'Dua Alif pendek', 'al-halq', 'Pangkal tenggorokan 2×', 'Putus pendek dua huruf Alif: a - a tanpa menyeret vokal.', 'Jangan digabung menjadi "aa".', 'Latihan cepat 2 huruf'),
            tile('1-1-17', 'اَ بَ اَ', 'a - ba - a', 'Alif + Ba + Alif', 'al-halq', 'Tenggorokan, bibir, tenggorokan', 'Baca langsung tiga ketukan pendek tanpa mengeja.', 'Jaga jarak ketukan sama rata.', 'Latihan kelancaran'),
            tile('1-1-18', 'بَ اَ بَ', 'ba - a - ba', 'Ba + Alif + Ba', 'asy-syafatan', 'Bibir, tenggorokan, bibir', 'Pastikan huruf Alif di tengah terbaca jernih dan pendek.', 'Jangan menyambungkan menjadi "baa".', 'Latihan kelancaran'),
          ],
          [
            tile('1-1-19', 'اَ اَ بَ', 'a - a - ba', 'Alif + Alif + Ba', 'al-halq', 'Tenggorokan ke bibir', 'Dua Alif pendek diikuti satu Ba pendek dengan tempo stabil.', 'Jangan menyeret huruf akhir.', 'Evaluasi Hal. 1'),
            tile('1-1-20', 'بَ بَ اَ', 'ba - ba - a', 'Ba + Ba + Alif', 'asy-syafatan', 'Bibir ke tenggorokan', 'Baca tegas dan lancar: ba - ba - a.', 'Pastikan huruf akhir tetap 1 ketuk.', 'Evaluasi Hal. 1'),
            tile('1-1-21', 'بَ اَ اَ', 'ba - a - a', 'Ba + Alif + Alif', 'asy-syafatan', 'Bibir ke tenggorokan', 'Akhiri latihan halaman 1 dengan tempo cepat, jelas, dan pendek.', 'Jangan memanjangkan dua Alif terakhir.', 'Evaluasi Hal. 1'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'تَ  —  ثَ  —  جَ',
        topicTitle: 'Huruf Ta, Tsa, dan Ja',
        instruction: 'Perhatikan perbedaan ujung lidah pada Ta (pangkal gigi atas) dan Tsa (sedikit keluar di ujung gigi atas).',
        rows: [
          [
            tile('1-2-1', 'تَ', 'ta', 'Ta', 'al-lisan', 'Ujung lidah ke pangkal gigi seri atas', 'Sentuhkan ujung lidah ke gusi/pangkal gigi seri atas lalu lepaskan halus dengan sedikit embusan napas (hams).', 'Jangan diucapkan berat seperti "tho".', 'Fathah (1 harakat pendek)'),
            tile('1-2-2', 'ثَ', 'tsa', 'Tsa', 'al-lisan', 'Ujung lidah menyentuh ujung gigi seri atas', 'Keluarkan sedikit ujung lidah menyentuh tepi gigi seri atas dengan hembusan lembut seperti "th" pada kata "think".', 'Jangan dibaca seperti huruf "sa" biasa.', 'Fathah (1 harakat pendek)'),
            tile('1-2-3', 'جَ', 'ja', 'Jim', 'al-lisan', 'Tengah lidah ke langit-langit atas', 'Tempelkan bagian tengah lidah ke langit-langit atas dengan mantap tanpa embusan angin berlebih.', 'Jangan terlalu lunak seperti "za" atau berdesis.', 'Fathah (1 harakat pendek)'),
          ],
          [
            tile('1-2-4', 'بَ تَ ثَ', 'ba - ta - tsa', 'Ba + Ta + Tsa', 'al-lisan', 'Bibir ke ujung lidah', 'Bedakan jelas bunyi "ta" (tajam) dan "tsa" (lembut di ujung gigi).', 'Jaga setiap huruf tepat satu ketukan pendek.', 'Latihan tiga huruf Fathah'),
            tile('1-2-5', 'تَ ثَ جَ', 'ta - tsa - ja', 'Ta + Tsa + Jim', 'al-lisan', 'Ujung lidah ke tengah lidah', 'Rasakan perpindahan kontak dari ujung lidah (ta, tsa) menuju tengah lidah (ja).', 'Jangan ragu saat berpindah ke huruf Ja.', 'Latihan tiga huruf Fathah'),
            tile('1-2-6', 'جَ تَ بَ', 'ja - ta - ba', 'Jim + Ta + Ba', 'al-lisan', 'Tengah lidah ke bibir', 'Baca lancar dari kanan ke kiri: ja - ta - ba.', 'Hindari memanjangkan huruf "ba" di akhir.', 'Latihan kombinasi Fathah'),
          ],
          [
            tile('1-2-7', 'ثَ بَ تَ', 'tsa - ba - ta', 'Tsa + Ba + Ta', 'al-lisan', 'Ujung gigi ke bibir & gusi', 'Pastikan ujung lidah keluar sedikit di awal (tsa), lalu bibir (ba), lalu gusi (ta).', 'Jangan tertukar jumlah titik Ta (2) dan Tsa (3).', 'Latihan pembeda titik'),
            tile('1-2-8', 'جَ ثَ اَ', 'ja - tsa - a', 'Jim + Tsa + Alif', 'al-lisan', 'Tengah lidah ke ujung gigi', 'Ucapkan Ja mantap, Tsa lembut, Alif bersih.', 'Jangan membaca Jim seperti Zai.', 'Latihan kombinasi'),
            tile('1-2-9', 'تَ جَ ثَ', 'ta - ja - tsa', 'Ta + Jim + Tsa', 'al-lisan', 'Lidah depan-tengah-depan', 'Lancar tanpa mengeja: ta - ja - tsa.', 'Jaga setiap huruf tepat 1 ketukan.', 'Latihan kombinasi'),
          ],
          [
            tile('1-2-10', 'تَ اَ بَ', 'ta - a - ba', 'Ta + Alif + Ba', 'al-lisan', 'Ujung lidah, tenggorokan, bibir', 'Awali dengan Ta ringan, Alif bersih, dan Ba mantap.', 'Pastikan semua huruf dibaca 1 ketuk.', 'Latihan variasi Hal. 2'),
            tile('1-2-11', 'ثَ جَ بَ', 'tsa - ja - ba', 'Tsa + Jim + Ba', 'al-lisan', 'Ujung gigi ke tengah lidah', 'Tsa lembut dengan ujung lidah, lalu Ja mantap dan Ba.', 'Jangan membaca Tsa seperti Sa.', 'Latihan variasi Hal. 2'),
            tile('1-2-12', 'بَ جَ تَ', 'ba - ja - ta', 'Ba + Jim + Ta', 'asy-syafatan', 'Bibir, tengah lidah, ujung lidah', 'Perhatikan titik bawah pada Ba dan Jim, titik atas dua pada Ta.', 'Jangan tertukar posisi titik Ba dan Ta.', 'Latihan pembeda titik'),
          ],
          [
            tile('1-2-13', 'جَ اَ ثَ', 'ja - a - tsa', 'Jim + Alif + Tsa', 'al-lisan', 'Tengah lidah ke ujung gigi', 'Baca lancar kanan ke kiri: ja - a - tsa.', 'Hindari memanjangkan huruf akhir.', 'Latihan kelancaran'),
            tile('1-2-14', 'ثَ تَ بَ', 'tsa - ta - ba', 'Tsa + Ta + Ba', 'al-lisan', 'Ujung gigi, gusi atas, bibir', 'Latih perpindahan cepat antara Tsa (titik 3) dan Ta (titik 2).', 'Perhatikan ketajaman pembeda Tsa vs Ta.', 'Latihan pembeda titik'),
            tile('1-2-15', 'بَ ثَ جَ', 'ba - tsa - ja', 'Ba + Tsa + Jim', 'al-lisan', 'Bibir, ujung gigi, tengah lidah', 'Baca berurutan 1-1-1 tanpa mengeja.', 'Jaga Tsa tetap lembut.', 'Latihan kelancaran'),
          ],
          [
            tile('1-2-16', 'تَ بَ جَ', 'ta - ba - ja', 'Ta + Ba + Jim', 'al-lisan', 'Ujung lidah, bibir, tengah lidah', 'Ucapkan Ta lembut, Ba mantap, Ja kuat tanpa desis.', 'Jangan melunakkan Jim.', 'Latihan kombinasi'),
            tile('1-2-17', 'جَ بَ ثَ', 'ja - ba - tsa', 'Jim + Ba + Tsa', 'al-lisan', 'Tengah lidah, bibir, ujung gigi', 'Jaga tempo pendek merata pada ketiga huruf.', 'Jangan lupa mengeluarkan sedikit ujung lidah pada Tsa.', 'Latihan kombinasi'),
            tile('1-2-18', 'اَ ثَ تَ', 'a - tsa - ta', 'Alif + Tsa + Ta', 'al-lisan', 'Tenggorokan ke ujung lidah', 'Bedakan cepat bunyi Tsa (3 titik) dan Ta (2 titik).', 'Jangan menyeret huruf akhir.', 'Latihan kombinasi'),
          ],
          [
            tile('1-2-19', 'تَ ثَ بَ', 'ta - tsa - ba', 'Ta + Tsa + Ba', 'al-lisan', 'Ujung lidah ke bibir', 'Baca cepat dan tepat: ta - tsa - ba.', 'Jaga setiap huruf tepat satu ketuk.', 'Evaluasi Hal. 2'),
            tile('1-2-20', 'جَ تَ ثَ', 'ja - ta - tsa', 'Jim + Ta + Tsa', 'al-lisan', 'Tengah lidah ke ujung lidah', 'Pastikan ketepatan bunyi Jim, Ta, dan Tsa tanpa ragu.', 'Jangan tertukar Ta dan Tsa.', 'Evaluasi Hal. 2'),
            tile('1-2-21', 'بَ اَ جَ', 'ba - a - ja', 'Ba + Alif + Jim', 'asy-syafatan', 'Bibir, tenggorokan, tengah lidah', 'Penutup halaman 2: baca tegas, cepat, dan tidak dipanjangkan.', 'Jaga huruf Alif di tengah tetap bersih.', 'Evaluasi Hal. 2'),
          ],
        ],
      },
      {
        pageNumber: 3,
        topicArabic: 'حَ  —  خَ  —  دَ  —  ذَ',
        topicTitle: 'Huruf Ha (Pedas), Kho, Da, dan Dza',
        instruction: 'Bedakan Ha (bersih dari tengah tenggorokan) dengan Kho (sedikit bergetar di ujung tenggorokan).',
        rows: [
          [
            tile('1-3-1', 'حَ', 'ha', 'Ha (Kecil/Pedas)', 'al-halq', 'Tengah tenggorokan (Wasthul Halq)', 'Alirkan napas bersih dan sedikit hangat dari tengah tenggorokan tanpa suara serak.', 'Jangan dibaca seperti "ha" biasa (هَ) atau terlalu parau seperti Kho.', 'Fathah (1 harakat pendek)'),
            tile('1-3-2', 'خَ', 'kho', 'Kho', 'al-halq', 'Ujung tenggorokan dekat langit-langit lunak', 'Bunyikan tebal dengan sedikit gesekan halus di tenggorokan atas, vokal cenderung "o" tebal (tafkhim).', 'Jangan terlalu keras hingga seperti mendengkur.', 'Fathah Tafkhim (tebal)'),
            tile('1-3-3', 'دَ', 'da', 'Dal', 'al-lisan', 'Ujung lidah ke pangkal gigi seri atas', 'Tekan ujung lidah ke pangkal gigi seri atas lalu lepaskan jelas berbunyi "da".', 'Jangan dilemahkan menjadi "ta".', 'Fathah (1 harakat pendek)'),
          ],
          [
            tile('1-3-4', 'ذَ', 'dza', 'Dzal', 'al-lisan', 'Ujung lidah menyentuh tepi gigi seri atas', 'Tempelkan ujung lidah di ujung gigi atas dengan suara bergetar lembut seperti "th" pada "this".', 'Jangan dibaca seperti "za" berdesis.', 'Fathah (1 harakat pendek)'),
            tile('1-3-5', 'حَ خَ دَ', 'ha - kho - da', 'Ha + Kho + Dal', 'al-halq', 'Tenggorokan ke ujung lidah', 'Latih kontras tipis (ha) lalu tebal (kho) lalu jelas (da).', 'Perhatikan ketukan agar tetap konstan.', 'Kombinasi tenggorokan & lidah'),
            tile('1-3-6', 'خَ ذَ حَ', 'kho - dza - ha', 'Kho + Dzal + Ha', 'al-halq', 'Tenggorokan & ujung lidah', 'Ucapkan kho tebal, dza lembut di ujung gigi, lalu ha bersih.', 'Jangan menukar bunyi Dzal dengan Dal.', 'Kombinasi 3 huruf'),
          ],
          [
            tile('1-3-7', 'دَ حَ جَ', 'da - ha - ja', 'Dal + Ha + Jim', 'al-halq', 'Ujung lidah ke tenggorokan', 'Bedakan Ha tanpa titik (حَ) dengan Jim bertitik bawah (جَ).', 'Jaga tempo pendek tanpa jeda.', 'Latihan pembeda bentuk'),
            tile('1-3-8', 'ذَ خَ تَ', 'dza - kho - ta', 'Dzal + Kho + Ta', 'al-lisan', 'Ujung gigi ke tenggorokan atas', 'Dzal bertitik satu di atas (ذَ) diikuti Kho tebal (خَ).', 'Jangan tukar Dzal dengan Za berdesis.', 'Latihan kombinasi'),
            tile('1-3-9', 'حَ دَ ذَ', 'ha - da - dza', 'Ha + Dal + Dzal', 'al-lisan', 'Tenggorokan ke ujung lidah', 'Latih kontras langsung Dal tanpa titik dan Dzal bertitik.', 'Tetap 1 ketukan pendek per huruf.', 'Latihan kombinasi'),
          ],
          [
            tile('1-3-10', 'خَ دَ بَ', 'kho - da - ba', 'Kho + Dal + Ba', 'al-halq', 'Tenggorokan atas, ujung lidah, bibir', 'Kho tebal, lalu Dal dan Ba tipis 1 ketuk masing-masing.', 'Jangan ikut menebalkan huruf Dal.', 'Latihan variasi Hal. 3'),
            tile('1-3-11', 'جَ حَ خَ', 'ja - ha - kho', 'Jim + Ha + Kho', 'al-halq', 'Tiga huruf serumpun', 'Perhatikan letak titik: Jim di bawah, Ha kosong, Kho di atas.', 'Bedakan bersihnya Ha dengan serak halus Kho.', 'Pembeda bentuk Jim-Ha-Kho'),
            tile('1-3-12', 'دَ ذَ تَ', 'da - dza - ta', 'Dal + Dzal + Ta', 'al-lisan', 'Ujung lidah & ujung gigi', 'Dal tegas di pangkal gigi, Dzal lembut di ujung gigi, Ta ringan.', 'Jangan menyamakan Dzal dengan Dal.', 'Pembeda Dal vs Dzal'),
          ],
          [
            tile('1-3-13', 'ذَ حَ بَ', 'dza - ha - ba', 'Dzal + Ha + Ba', 'al-halq', 'Ujung gigi, tenggorokan, bibir', 'Baca lancar tanpa mengeja: dza - ha - ba.', 'Jaga Ha tetap jernih dari tengah tenggorokan.', 'Latihan kelancaran'),
            tile('1-3-14', 'خَ جَ دَ', 'kho - ja - da', 'Kho + Jim + Dal', 'al-halq', 'Tenggorokan atas ke tengah lidah', 'Kho tebal, Jim mantap, Dal jelas.', 'Jangan tertukar posisi titik Kho dan Jim.', 'Latihan kelancaran'),
            tile('1-3-15', 'حَ ثَ دَ', 'ha - tsa - da', 'Ha + Tsa + Dal', 'al-lisan', 'Tenggorokan ke ujung gigi', 'Ha bersih, Tsa lembut ujung gigi, Dal tegas.', 'Pastikan setiap huruf tepat 1 ketuk.', 'Latihan kelancaran'),
          ],
          [
            tile('1-3-16', 'بَ ذَ خَ', 'ba - dza - kho', 'Ba + Dzal + Kho', 'asy-syafatan', 'Bibir, ujung gigi, tenggorokan atas', 'Baca mengalir 1-1-1: ba - dza - kho.', 'Jangan memanjangkan huruf Kho di akhir.', 'Latihan kelancaran'),
            tile('1-3-17', 'دَ خَ حَ', 'da - kho - ha', 'Dal + Kho + Ha', 'al-halq', 'Ujung lidah ke tenggorokan', 'Kontraskan langsung Kho tebal (خَ) dengan Ha bersih (حَ).', 'Jangan menukar titik Kho dan Ha.', 'Kontras Kho vs Ha'),
            tile('1-3-18', 'تَ دَ ذَ', 'ta - da - dza', 'Ta + Dal + Dzal', 'al-lisan', 'Ujung lidah & ujung gigi', 'Ta tipis ringan, Dal tegas, Dzal lembut di tepi gigi.', 'Jaga ritme pendek seragam.', 'Latihan kelancaran'),
          ],
          [
            tile('1-3-19', 'حَ خَ ذَ', 'ha - kho - dza', 'Ha + Kho + Dzal', 'al-halq', 'Tenggorokan ke ujung gigi', 'Evaluasi pembeda Ha, Kho, dan Dzal dalam satu rangkaian.', 'Tetap cepat dan jelas 1 ketuk.', 'Evaluasi Hal. 3'),
            tile('1-3-20', 'جَ دَ خَ', 'ja - da - kho', 'Jim + Dal + Kho', 'al-halq', 'Tengah lidah, ujung lidah, tenggorokan', 'Jim mantap, Dal tegas, Kho tebal.', 'Jangan menyeret huruf akhir.', 'Evaluasi Hal. 3'),
            tile('1-3-21', 'ذَ دَ حَ', 'dza - da - ha', 'Dzal + Dal + Ha', 'al-lisan', 'Ujung gigi, pangkal gigi, tenggorokan', 'Penutup halaman 3: bedakan Dzal, Dal, dan Ha dengan tepat.', 'Pastikan tidak ada huruf yang dipanjangkan.', 'Evaluasi Hal. 3'),
          ],
        ],
      },
      {
        pageNumber: 4,
        topicArabic: 'رَ  —  زَ  —  سَ  —  شَ',
        topicTitle: 'Huruf Ro, Za, Sa, dan Sya',
        instruction: 'Fokus pada sifat desis (Safir) pada Za dan Sa, serta sebaran angin (Tafasyi) pada Sya.',
        rows: [
          [
            tile('1-4-1', 'رَ', 'ro', 'Ro', 'al-lisan', 'Punggung ujung lidah ke gusi atas', 'Getarkan ujung lidah cukup satu kali dengan tebal (tafkhim) berbunyi "ro".', 'Jangan menggetarkan lidah berlebihan ("rrrrro").', 'Fathah Tafkhim (Ro tebal)'),
            tile('1-4-2', 'زَ', 'za', 'Zai', 'al-lisan', 'Ujung lidah dekat gigi seri bawah', 'Rapatkan gigi sedikit dan alirkan suara bergetar tajam seperti bunyi lebah "za".', 'Jangan dibaca tumpul seperti Dzal (ذَ).', 'Fathah (Sifat Safir)'),
            tile('1-4-3', 'سَ', 'sa', 'Sin', 'al-lisan', 'Ujung lidah dekat gigi seri bawah', 'Alirkan udara tipis dan tajam di antara gigi seri berbunyi "sa" ringan.', 'Jangan ditebalkan seperti Shod (صَ).', 'Fathah (Tipis / Tarqiq)'),
          ],
          [
            tile('1-4-4', 'شَ', 'sya', 'Syin', 'al-lisan', 'Tengah lidah ke langit-langit atas', 'Sebarkan embusan angin di dalam mulut hingga terdengar bunyi "sya" yang lembut.', 'Jangan memonyongkan bibir saat mengucapkannya.', 'Fathah (Sifat Tafasyi)'),
            tile('1-4-5', 'رَ زَ سَ', 'ro - za - sa', 'Ro + Zai + Sin', 'al-lisan', 'Ujung lidah', 'Baca berurutan dengan tempo pendek dan mantap.', 'Bedakan getaran Zai dengan desis tanpa getar pada Sin.', 'Latihan tiga huruf Fathah'),
            tile('1-4-6', 'سَ شَ رَ', 'sa - sya - ro', 'Sin + Syin + Ro', 'al-lisan', 'Ujung ke tengah lidah', 'Rasakan perbedaan angin tipis "sa" dan angin menyebar "sya".', 'Pastikan "ro" diucapkan tebal.', 'Latihan kontras desis'),
          ],
          [
            tile('1-4-7', 'زَ دَ رَ', 'za - da - ro', 'Zai + Dal + Ro', 'al-lisan', 'Ujung lidah', 'Bedakan lengkungan Zai/Ro dengan sudut siku Dal.', 'Zai berdesis tajam, Ro bergetar tunggal.', 'Latihan pembeda bentuk'),
            tile('1-4-8', 'شَ حَ سَ', 'sya - ha - sa', 'Syin + Ha + Sin', 'al-lisan', 'Tengah lidah ke tenggorokan', 'Syin bertitik tiga, Sin tanpa titik.', 'Jangan campurkan bunyi Syin dengan Tsa.', 'Latihan kombinasi'),
            tile('1-4-9', 'رَ سَ زَ', 'ro - sa - za', 'Ro + Sin + Zai', 'al-lisan', 'Ujung lidah', 'Baca cepat 1 ketuk tiap huruf: ro - sa - za.', 'Jaga kejernihan desis Sa dan Za.', 'Latihan kombinasi'),
          ],
          [
            tile('1-4-10', 'شَ سَ زَ', 'sya - sa - za', 'Syin + Sin + Zai', 'al-lisan', 'Tengah lidah ke ujung lidah', 'Kontraskan angin menyebar (sya), desis tipis (sa), dan desis bergetar (za).', 'Jangan memonyongkan bibir saat membaca Sya.', 'Latihan kontras desis'),
            tile('1-4-11', 'زَ رَ ذَ', 'za - ro - dza', 'Zai + Ro + Dzal', 'al-lisan', 'Ujung lidah & ujung gigi', 'Bedakan tajamnya Zai (za) dengan lembutnya Dzal (dza).', 'Jangan membaca Dzal dengan desis.', 'Latihan pembeda Za vs Dza'),
            tile('1-4-12', 'سَ ثَ شَ', 'sa - tsa - sya', 'Sin + Tsa + Syin', 'al-lisan', 'Ujung lidah, ujung gigi, tengah lidah', 'Tiga bunyi yang sering tertukar: sa (desis), tsa (ujung gigi), sya (menyebar).', 'Latih perlahan lalu percepat 1 ketuk.', 'Latihan pembeda Sa-Tsa-Sya'),
          ],
          [
            tile('1-4-13', 'رَ خَ زَ', 'ro - kho - za', 'Ro + Kho + Zai', 'al-halq', 'Ujung lidah & tenggorokan atas', 'Ro dan Kho tebal, lalu Zai tipis berdesis tajam.', 'Jangan menebalkan huruf Zai.', 'Latihan variasi Hal. 4'),
            tile('1-4-14', 'شَ جَ رَ', 'sya - ja - ro', 'Syin + Jim + Ro', 'al-lisan', 'Tengah lidah ke gusi atas', 'Sya lembut menyebar, Ja mantap, Ro tebal.', 'Baca mengalir pendek 1-1-1.', 'Latihan variasi Hal. 4'),
            tile('1-4-15', 'سَ دَ زَ', 'sa - da - za', 'Sin + Dal + Zai', 'al-lisan', 'Ujung lidah', 'Perhatikan desis tanpa getar pada Sin dan desis bergetar pada Zai.', 'Pastikan Dal di tengah tetap tegas.', 'Latihan kelancaran'),
          ],
          [
            tile('1-4-16', 'زَ حَ سَ', 'za - ha - sa', 'Zai + Ha + Sin', 'al-halq', 'Ujung lidah & tengah tenggorokan', 'Za bergetar, Ha bersih, Sa tipis.', 'Jangan mencampur Ha dengan Kho.', 'Latihan kelancaran'),
            tile('1-4-17', 'رَ تَ شَ', 'ro - ta - sya', 'Ro + Ta + Syin', 'al-lisan', 'Ujung ke tengah lidah', 'Ro tebal, Ta tipis ringan, Sya menyebar.', 'Jaga tempo pendek konsisten.', 'Latihan kelancaran'),
            tile('1-4-18', 'سَ بَ رَ', 'sa - ba - ro', 'Sin + Ba + Ro', 'al-lisan', 'Ujung lidah, bibir, gusi atas', 'Baca langsung: sa - ba - ro tanpa ragu.', 'Jangan memanjangkan suku kata akhir.', 'Latihan kelancaran'),
          ],
          [
            tile('1-4-19', 'شَ ذَ زَ', 'sya - dza - za', 'Syin + Dzal + Zai', 'al-lisan', 'Tengah lidah ke ujung lidah', 'Bedakan jelas Dzal (lembut ujung gigi) dan Zai (desis tajam).', 'Tetap 1 ketuk per huruf.', 'Evaluasi Hal. 4'),
            tile('1-4-20', 'زَ خَ شَ', 'za - kho - sya', 'Zai + Kho + Syin', 'al-halq', 'Ujung lidah, tenggorokan, tengah lidah', 'Za tajam, Kho tebal, Sya menyebar lembut.', 'Jaga kejelasan tiap huruf.', 'Evaluasi Hal. 4'),
            tile('1-4-21', 'سَ جَ رَ', 'sa - ja - ro', 'Sin + Jim + Ro', 'al-lisan', 'Ujung lidah ke tengah lidah', 'Evaluasi penutup halaman 4: baca lancar 1 ketuk tiap huruf.', 'Jangan getarkan Ro berlebihan.', 'Evaluasi Hal. 4'),
          ],
        ],
      },
      {
        pageNumber: 5,
        topicArabic: 'صَ — ضَ — طَ — ظَ — عَ — غَ',
        topicTitle: 'Huruf Tebal (Isti\'la) & Tenggorokan',
        instruction: 'Angkat pangkal lidah untuk huruf tebal (Sho, Dho, Tho, Zho) dan perhatikan kejernihan huruf \'Ain.',
        rows: [
          [
            tile('1-5-1', 'صَ', 'sho', 'Shod', 'al-lisan', 'Ujung lidah dekat gigi bawah + pangkal lidah naik', 'Bentuk desis tebal dan penuh di rongga mulut berbunyi "sho".', 'Jangan dimonyongkan bibirnya; tebal berasal dari pangkal lidah.', 'Fathah Tafkhim (Tebal)'),
            tile('1-5-2', 'ضَ', 'dho', 'Dhod', 'al-lisan', 'Tepi lidah menempel geraham atas', 'Tempelkan sisi lidah (kiri/kanan) ke gigi geraham atas dengan tekanan lembut lalu lepas berbunyi "dho".', 'Jangan dibaca seperti "da" biasa.', 'Fathah Tafkhim (Istithalah)'),
            tile('1-5-3', 'طَ', 'tho', 'Tho', 'al-lisan', 'Ujung lidah ke pangkal gigi atas + pangkal lidah naik', 'Tekan kuat pangkal lidah ke atas agar suara "tho" keluar padat dan tidak berdesis.', 'Jangan ada hembusan angin seperti huruf Ta.', 'Fathah Tafkhim kuat'),
          ],
          [
            tile('1-5-4', 'عَ', '\'a', '\'Ain', 'al-halq', 'Tengah tenggorokan', 'Tekan lembut otot tengah tenggorokan sehingga terdengar suara "\'a" yang bening dan dalam.', 'Jangan dibaca sama persis dengan Alif (اَ) atau sengau ke hidung.', 'Fathah Tengah Tenggorokan'),
            tile('1-5-5', 'غَ', 'gho', 'Ghoin', 'al-halq', 'Ujung tenggorokan atas', 'Bunyikan lembut seperti berkumur halus dengan suara tebal "gho".', 'Jangan terlalu kasar seperti huruf Kho.', 'Fathah Tafkhim'),
            tile('1-5-6', 'صَ عَ غَ', 'sho - \'a - gho', 'Shod + \'Ain + Ghoin', 'al-halq', 'Lidah tebal ke tenggorokan', 'Latih perpindahan dari huruf lidah tebal ke tenggorokan tengah dan atas.', 'Pastikan setiap huruf jelas satu ketukan.', 'Evaluasi huruf tebal'),
          ],
          [
            tile('1-5-7', 'ظَ', 'zho', 'Zho', 'al-lisan', 'Ujung lidah ke tepi gigi atas + pangkal lidah naik', 'Sama posisi dengan Dzal namun pangkal lidah terangkat tebal berbunyi "zho".', 'Jangan dibaca seperti "za" tipis.', 'Fathah Tafkhim tebal'),
            tile('1-5-8', 'ضَ طَ ظَ', 'dho - tho - zho', 'Dhod + Tho + Zho', 'al-lisan', 'Tiga huruf tebal (Isti\'la)', 'Jaga mulut tetap mantap, tebal berasal dari pangkal lidah naik.', 'Jangan memonyongkan bibir saat membaca tebal.', 'Latihan huruf tebal'),
            tile('1-5-9', 'عَ ضَ طَ', '\'a - dho - tho', '\'Ain + Dhod + Tho', 'al-halq', 'Tenggorokan ke lidah tebal', 'Awali dengan \'Ain bening lalu dua huruf tebal berurutan.', 'Jangan menukar \'Ain dengan Alif.', 'Latihan kombinasi'),
          ],
          [
            tile('1-5-10', 'صَ سَ ضَ', 'sho - sa - dho', 'Shod + Sin + Dhod', 'al-lisan', 'Kontras tebal-tipis desis', 'Bedakan tebalnya Shod (sho) dengan tipisnya Sin (sa), lalu Dhod di tepi lidah.', 'Jangan menebalkan huruf Sin di tengah.', 'Kontras Tafkhim vs Tarqiq'),
            tile('1-5-11', 'طَ تَ ظَ', 'tho - ta - zho', 'Tho + Ta + Zho', 'al-lisan', 'Kontras Tho tebal & Ta tipis', 'Tho tebal tanpa angin, Ta tipis ringan, Zho tebal di ujung gigi.', 'Jangan mencampur bunyi Tho dan Ta.', 'Kontras Tafkhim vs Tarqiq'),
            tile('1-5-12', 'عَ اَ غَ', '\'a - a - gho', '\'Ain + Alif + Ghoin', 'al-halq', 'Tengah, pangkal, ujung tenggorokan', 'Latih perbedaan langsung \'Ain (dalam), Alif (terbuka), dan Ghoin (berkumur halus).', 'Jangan menyamakan \'Ain dengan Alif.', 'Kontras tenggorokan'),
          ],
          [
            tile('1-5-13', 'ضَ دَ صَ', 'dho - da - sho', 'Dhod + Dal + Shod', 'al-lisan', 'Tepi lidah vs ujung lidah', 'Dhod tebal dari sisi lidah, Dal tipis dari ujung lidah, Shod desis tebal.', 'Jangan membaca Dhod sama seperti Dal.', 'Kontras Dhod vs Dal'),
            tile('1-5-14', 'ظَ ذَ طَ', 'zho - dza - tho', 'Zho + Dzal + Tho', 'al-lisan', 'Ujung gigi tebal vs tipis', 'Zho tebal, Dzal tipis lembut, Tho tebal mantap.', 'Jaga posisi ujung lidah pada Zho dan Dzal.', 'Kontras Zho vs Dzal'),
            tile('1-5-15', 'غَ خَ عَ', 'gho - kho - \'a', 'Ghoin + Kho + \'Ain', 'al-halq', 'Tenggorokan atas ke tengah', 'Bedakan Ghoin (lembut) dan Kho (sedikit gesekan), akhiri \'Ain bening.', 'Jangan membaca Ghoin terlalu kasar.', 'Latihan huruf tenggorokan'),
          ],
          [
            tile('1-5-16', 'صَ طَ عَ', 'sho - tho - \'a', 'Shod + Tho + \'Ain', 'al-halq', 'Lidah tebal ke tengah tenggorokan', 'Dua huruf tebal diikuti \'Ain tipis bersih.', 'Pastikan setiap huruf 1 ketukan pendek.', 'Latihan kelancaran'),
            tile('1-5-17', 'ضَ غَ ظَ', 'dho - gho - zho', 'Dhod + Ghoin + Zho', 'al-halq', 'Tiga huruf tebal (Isti\'la)', 'Jaga pangkal lidah terangkat mantap pada ketiga huruf.', 'Jangan memonyongkan bibir.', 'Latihan huruf tebal'),
            tile('1-5-18', 'طَ صَ رَ', 'tho - sho - ro', 'Tho + Shod + Ro', 'al-lisan', 'Lidah tebal', 'Baca cepat dan padat: tho - sho - ro.', 'Getarkan Ro cukup sekali.', 'Latihan huruf tebal'),
          ],
          [
            tile('1-5-19', 'عَ حَ غَ', '\'a - ha - gho', '\'Ain + Ha + Ghoin', 'al-halq', 'Tiga huruf tenggorokan', '\'Ain dan Ha dari tengah tenggorokan, Ghoin dari ujung tenggorokan.', 'Jaga kejelasan makhraj tenggorokan.', 'Evaluasi Hal. 5'),
            tile('1-5-20', 'ظَ زَ ضَ', 'zho - za - dho', 'Zho + Zai + Dhod', 'al-lisan', 'Kontras Zho, Zai, Dhod', 'Zho tebal di ujung gigi, Zai tipis berdesis, Dhod dari tepi lidah.', 'Jangan menukar Zho dengan Zai.', 'Evaluasi Hal. 5'),
            tile('1-5-21', 'غَ صَ طَ', 'gho - sho - tho', 'Ghoin + Shod + Tho', 'al-halq', 'Tenggorokan & lidah tebal', 'Evaluasi penutup halaman 5: tegas, tebal, dan 1 ketuk tiap huruf.', 'Jangan menyeret huruf akhir.', 'Evaluasi Hal. 5'),
          ],
        ],
      },
      {
        pageNumber: 6,
        topicArabic: 'فَ — قَ — كَ — لَ — مَ — نَ — وَ — هَ — يَ',
        topicTitle: 'Huruf Akhir & Evaluasi Jilid 1',
        instruction: 'Selesaikan seluruh huruf Hijaiyah Fathah. Jika sudah lancar tanpa ragu, ikuti Ujian Jilid 1 untuk membuka Jilid 2.',
        rows: [
          [
            tile('1-6-1', 'فَ قَ كَ', 'fa - qo - ka', 'Fa + Qof + Kaf', 'al-lisan', 'Bibir bawah ke pangkal lidah', 'Fa: gigi atas sentuh bibir bawah bagian dalam. Qo: pangkal lidah tebal. Ka: sedikit lebih depan dan ringan.', 'Bedakan tebalnya Qof (qo) dengan ringannya Kaf (ka).', 'Latihan 3 huruf'),
            tile('1-6-2', 'لَ مَ نَ', 'la - ma - na', 'Lam + Mim + Nun', 'al-lisan', 'Lidah & bibir', 'Ucapkan jernih dan mengalir pendek: la - ma - na.', 'Jangan ditahan dengungnya karena belum bertasydid.', 'Latihan 3 huruf'),
            tile('1-6-3', 'وَ هَ يَ', 'wa - ha - ya', 'Waw + Ha + Ya', 'asy-syafatan', 'Bibir membulat, pangkal tenggorokan, tengah lidah', 'Wa: bulatkan dua bibir. Ha: dada/pangkal tenggorokan lega. Ya: tengah lidah naik ringan.', 'Bedakan "ha" lega (هَ) dengan "ha" pedas (حَ).', 'Penutup Hijaiyah'),
          ],
          [
            tile('1-6-4', 'كَ تَ بَ', 'ka - ta - ba', 'Kaf + Ta + Ba', 'al-lisan', 'Evaluasi kata pendek', 'Baca mengalir tanpa terputus-putus namun tetap 1 ketukan tiap huruf.', 'Jangan menyeret huruf akhir.', 'Evaluasi Jilid 1'),
            tile('1-6-5', 'قَ رَ اَ', 'qo - ro - a', 'Qof + Ro + Alif', 'al-lisan', 'Evaluasi kata pendek', 'Qo tebal, Ro tebal, lalu Alif bersih "a".', 'Jaga ketepatan ketukan 1-1-1.', 'Evaluasi Jilid 1'),
            tile('1-6-6', 'عَ مَ لَ', '\'a - ma - la', '\'Ain + Mim + Lam', 'al-halq', 'Evaluasi kata pendek', 'Awali dengan \'Ain bening dari tengah tenggorokan, lanjutkan ma - la.', 'Jangan mengubah \'Ain menjadi Alif.', 'Evaluasi Jilid 1'),
          ],
          [
            tile('1-6-7', 'فَ تَ حَ', 'fa - ta - ha', 'Fa + Ta + Ha', 'al-halq', 'Bibir, ujung lidah, tengah tenggorokan', 'Baca mengalir langsung: fa - ta - ha.', 'Pastikan Ha di akhir adalah Ha pedas bersih.', 'Evaluasi kata Jilid 1'),
            tile('1-6-8', 'نَ ظَ رَ', 'na - zho - ro', 'Nun + Zho + Ro', 'al-lisan', 'Ujung lidah tipis ke tebal', 'Nun tipis, Zho tebal, Ro tebal: na - zho - ro.', 'Jangan menipiskan Zho menjadi Za.', 'Evaluasi kata Jilid 1'),
            tile('1-6-9', 'ذَ هَ بَ', 'dza - ha - ba', 'Dzal + Ha + Ba', 'al-halq', 'Ujung gigi, pangkal tenggorokan, bibir', 'Dzal lembut, Ha lega dari dada, Ba mantap.', 'Bedakan Ha lega (هَ) dengan Ha pedas (حَ).', 'Evaluasi kata Jilid 1'),
          ],
          [
            tile('1-6-10', 'جَ لَ سَ', 'ja - la - sa', 'Jim + Lam + Sin', 'al-lisan', 'Tengah lidah ke ujung lidah', 'Baca cepat tanpa terputus: ja - la - sa.', 'Pastikan tiap huruf pendek 1 ketuk.', 'Evaluasi kata Jilid 1'),
            tile('1-6-11', 'نَ صَ رَ', 'na - sho - ro', 'Nun + Shod + Ro', 'al-lisan', 'Tipis ke tebal', 'Nun tipis, lalu Shod dan Ro tebal.', 'Jangan menebalkan Nun di awal.', 'Evaluasi kata Jilid 1'),
            tile('1-6-12', 'خَ لَ قَ', 'kho - la - qo', 'Kho + Lam + Qof', 'al-halq', 'Tebal - tipis - tebal', 'Kho tebal, Lam tipis ringan, Qof tebal.', 'Jaga Lam tetap tipis di tengah.', 'Evaluasi kata Jilid 1'),
          ],
          [
            tile('1-6-13', 'سَ جَ دَ', 'sa - ja - da', 'Sin + Jim + Dal', 'al-lisan', 'Ujung & tengah lidah', 'Baca lancar: sa - ja - da.', 'Jangan menyeret huruf akhir.', 'Evaluasi kata Jilid 1'),
            tile('1-6-14', 'غَ فَ رَ', 'gho - fa - ro', 'Ghoin + Fa + Ro', 'al-halq', 'Tenggorokan atas, bibir, ujung lidah', 'Gho tebal, Fa ringan di bibir bawah, Ro tebal.', 'Pastikan titik satu pada Ghoin dan Fa.', 'Evaluasi kata Jilid 1'),
            tile('1-6-15', 'دَ خَ لَ', 'da - kho - la', 'Dal + Kho + Lam', 'al-halq', 'Ujung lidah & tenggorokan atas', 'Dal tipis, Kho tebal, Lam tipis.', 'Jangan membaca Dal seperti Dzal.', 'Evaluasi kata Jilid 1'),
          ],
          [
            tile('1-6-16', 'خَ رَ جَ', 'kho - ro - ja', 'Kho + Ro + Jim', 'al-halq', 'Tenggorokan atas ke tengah lidah', 'Kho tebal, Ro tebal, Jim mantap.', 'Jaga ketukan 1-1-1 rapi.', 'Evaluasi kata Jilid 1'),
            tile('1-6-17', 'شَ كَ رَ', 'sya - ka - ro', 'Syin + Kaf + Ro', 'al-lisan', 'Tengah, pangkal, ujung lidah', 'Sya menyebar, Ka ringan, Ro tebal.', 'Jangan tertukar Kaf (ka) dengan Qof (qo).', 'Evaluasi kata Jilid 1'),
            tile('1-6-18', 'صَ بَ رَ', 'sho - ba - ro', 'Shod + Ba + Ro', 'al-lisan', 'Lidah tebal, bibir, gusi atas', 'Shod tebal, Ba tipis di bibir, Ro tebal.', 'Jangan ikut menebalkan huruf Ba.', 'Evaluasi kata Jilid 1'),
          ],
          [
            tile('1-6-19', 'ضَ رَ بَ', 'dho - ro - ba', 'Dhod + Ro + Ba', 'al-lisan', 'Tepi lidah, gusi atas, bibir', 'Dhod dari sisi lidah, Ro tebal, Ba ringan.', 'Tetap 1 harakat tiap huruf.', 'Evaluasi akhir Jilid 1'),
            tile('1-6-20', 'حَ مَ دَ', 'ha - ma - da', 'Ha + Mim + Dal', 'al-halq', 'Tengah tenggorokan, bibir, ujung lidah', 'Ha pedas bersih, Mim ringan, Dal tegas.', 'Bedakan Ha pedas dengan Ha besar.', 'Evaluasi akhir Jilid 1'),
            tile('1-6-21', 'وَ عَ دَ', 'wa - \'a - da', 'Waw + \'Ain + Dal', 'asy-syafatan', 'Bibir bulat, tengah tenggorokan, ujung lidah', 'Bulatkan bibir di Wa, jernihkan \'Ain, akhiri Dal tegas.', 'Siap lanjut Ujian Jilid 1!', 'Evaluasi akhir Jilid 1'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex1-1',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan audio lalu pilih huruf Hijaiyah yang tepat:',
        ttsText: 'ثَ',
        options: [
          { id: 'a', label: 'Ta (تَ)', arabic: 'تَ' },
          { id: 'b', label: 'Tsa (ثَ)', arabic: 'ثَ' },
          { id: 'c', label: 'Sa (سَ)', arabic: 'سَ' },
          { id: 'd', label: 'Ba (بَ)', arabic: 'بَ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Bunyi "Tsa" keluar dari ujung lidah menyentuh ujung gigi atas, ditulis dengan titik tiga di atas (ثَ).',
      },
      {
        id: 'ex1-2',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana cara membaca susunan huruf berikut dengan benar?',
        arabicDisplay: 'حَ خَ دَ',
        ttsText: 'حَ خَ دَ',
        options: [
          { id: 'a', label: 'ja - ha - da' },
          { id: 'b', label: 'ha - kho - da' },
          { id: 'c', label: 'kho - ha - dza' },
          { id: 'd', label: 'ha - ja - dza' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Perhatikan titiknya: حَ tanpa titik (ha), خَ titik satu di atas (kho), dan دَ tanpa titik (da).',
      },
      {
        id: 'ex1-3',
        type: 'makhraj-check',
        prompt: 'Dari manakah makhraj (tempat keluar) huruf \'Ain (عَ) yang benar?',
        arabicDisplay: 'عَ',
        ttsText: 'عَ',
        options: [
          { id: 'a', label: 'Kedua bibir yang dirapatkan' },
          { id: 'b', label: 'Ujung lidah menyentuh gigi seri bawah' },
          { id: 'c', label: 'Tengah tenggorokan (Wasthul Halq)' },
          { id: 'd', label: 'Rongga hidung (Al-Khaisyum)' },
        ],
        correctOptionId: 'c',
        correctionHint: 'Huruf \'Ain (عَ) dan Ha pedas (حَ) keluar dari tengah tenggorokan (Wasthul Halq).',
      },
      {
        id: 'ex1-4',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan pelafalan berikut dan pilih kata yang sesuai:',
        ttsText: 'قَ رَ اَ',
        options: [
          { id: 'a', label: 'ka - ro - a', arabic: 'كَ رَ اَ' },
          { id: 'b', label: 'qo - za - a', arabic: 'قَ زَ اَ' },
          { id: 'c', label: 'qo - ro - a', arabic: 'قَ رَ اَ' },
          { id: 'd', label: 'fa - ro - a', arabic: 'فَ رَ اَ' },
        ],
        correctOptionId: 'c',
        correctionHint: 'Suara tebal "qo" adalah huruf Qof (قَ) bertitik dua, diikuti Ro (رَ) dan Alif (اَ).',
      },
      {
        id: 'ex1-5',
        type: 'arabic-to-latin',
        prompt: 'Pilih bacaan yang tepat untuk rangkaian huruf berikut:',
        arabicDisplay: 'صَ ضَ طَ',
        ttsText: 'صَ ضَ طَ',
        options: [
          { id: 'a', label: 'sa - da - ta' },
          { id: 'b', label: 'sho - dho - tho' },
          { id: 'c', label: 'sya - dza - tho' },
          { id: 'd', label: 'sho - zho - ta' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Ketiganya adalah huruf tebal (Isti\'la): صَ (sho), ضَ (dho), dan طَ (tho).',
      },
      {
        id: 'ex1-6',
        type: 'arabic-to-latin',
        prompt: 'Baca dari kanan ke kiri, manakah bacaan yang tepat?',
        arabicDisplay: 'عَ مَ لَ',
        ttsText: 'عَ مَ لَ',
        options: [
          { id: 'a', label: 'la - ma - \'a' },
          { id: 'b', label: 'gho - ma - la' },
          { id: 'c', label: '\'a - na - la' },
          { id: 'd', label: '\'a - ma - la' },
        ],
        correctOptionId: 'd',
        correctionHint: 'Ingat arah membaca Arab dari kanan ke kiri: عَ (\'a) — مَ (ma) — لَ (la).',
      },
    ],
  },

  // ==========================================
  // IQRO' JILID 2
  // ==========================================
  {
    level: 2,
    title: 'Jilid 2',
    subtitle: 'Huruf Bersambung & Mad Thabi\'i (Alif)',
    summary: 'Mempelajari bentuk huruf saat disambung di awal, tengah, dan akhir kata serta membedakan bacaan pendek (1 harakat) dengan panjang (2 harakat).',
    examTimeLimitSeconds: 120,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'بَتَ  —  بَثَ  —  تَبَ',
        topicTitle: 'Menyambung Huruf Awal dan Akhir',
        instruction: 'Kenali titik huruf saat bentuknya disambung. Baca tetap pendek dan lancar.',
        rows: [
          [
            tile('2-1-1', 'بَتَ', 'bata', 'Ba + Ta bersambung', 'asy-syafatan', 'Bibir ke ujung lidah', 'Bentuk Ba di awal kehilangan lengkungan akhir, tetap dikenali dari satu titik di bawah.', 'Jangan tertukar dengan Na-ta (نَتَ).', 'Fathah bersambung pendek'),
            tile('2-1-2', 'تَبَ', 'taba', 'Ta + Ba bersambung', 'al-lisan', 'Ujung lidah ke bibir', 'Ta di awal memiliki dua titik di atas, diikuti Ba di akhir kata.', 'Jaga ketukan 1-1 yang rapi.', 'Fathah bersambung pendek'),
            tile('2-1-3', 'نَبَ', 'naba', 'Nun + Ba bersambung', 'al-lisan', 'Ujung lidah ke bibir', 'Nun di awal punya satu titik di atas, berbeda dengan Ba yang titiknya di bawah.', 'Perhatikan posisi titik atas vs bawah.', 'Fathah bersambung pendek'),
          ],
          [
            tile('2-1-4', 'بَتَثَ', 'batatsa', 'Ba + Ta + Tsa', 'al-lisan', 'Tiga huruf bersambung', 'Baca tiga ketukan merata: ba-ta-tsa.', 'Jangan memanjangkan suku kata terakhir.', 'Tiga huruf bersambung'),
            tile('2-1-5', 'نَصَرَ', 'nashoro', 'Nun + Shod + Ro', 'al-lisan', 'Lidah & Tafkhim', 'Nun tipis (na), lalu Shod dan Ro dibaca tebal (sho-ro).', 'Huruf Ro tidak bisa disambung ke huruf setelahnya.', 'Kata kerja dasar'),
            tile('2-1-6', 'كَتَبَ', 'kataba', 'Kaf + Ta + Ba', 'al-lisan', 'Pangkal lidah ke bibir', 'Perhatikan bentuk Kaf di awal kata berubah menjadi seperti lengkungan condong.', 'Kenali bentuk khas Kaf awal.', 'Kata bersambung'),
          ],
          [
            tile('2-1-7', 'نَتَ', 'nata', 'Nun + Ta bersambung', 'al-lisan', 'Ujung lidah', 'Nun awal bertitik satu di atas, Ta akhir bertitik dua di atas.', 'Jangan tertukar dengan Ba-ta (بَتَ).', 'Pembeda titik sambung'),
            tile('2-1-8', 'ثَبَتَ', 'tsabata', 'Tsa + Ba + Ta', 'al-lisan', 'Ujung gigi, bibir, pangkal gigi', 'Baca lancar tiga huruf bersambung: tsa-ba-ta.', 'Hitung titiknya: 3 atas, 1 bawah, 2 atas.', 'Tiga huruf bersambung'),
            tile('2-1-9', 'نَبَتَ', 'nabata', 'Nun + Ba + Ta', 'al-lisan', 'Ujung lidah & bibir', 'Nun (1 atas), Ba (1 bawah), Ta (2 atas).', 'Jangan ragu saat mengenali titik di tengah.', 'Tiga huruf bersambung'),
          ],
          [
            tile('2-1-10', 'بَيَنَ', 'bayana', 'Ba + Ya + Nun', 'al-lisan', 'Bibir, tengah lidah, ujung lidah', 'Ya di tengah bertitik dua di bawah (ـيـ).', 'Bedakan Ya tengah (2 bawah) dengan Ta tengah (2 atas).', 'Bentuk tengah Ya'),
            tile('2-1-11', 'تَرَكَ', 'taroka', 'Ta + Ro + Kaf', 'al-lisan', 'Ujung lidah ke pangkal lidah', 'Ro memutus sambungan sehingga Kaf berdiri utuh di akhir.', 'Ro Fathah dibaca tebal.', 'Huruf pemutus sambungan'),
            tile('2-1-12', 'صَبَرَ', 'shobaro', 'Shod + Ba + Ro', 'al-lisan', 'Tebal - tipis - tebal', 'Shod tebal, Ba tipis di tengah, Ro tebal di akhir.', 'Jangan menebalkan huruf Ba.', 'Kata kerja dasar'),
          ],
          [
            tile('2-1-13', 'قَرَأَ', 'qoro-a', 'Qof + Ro + Hamzah', 'al-lisan', 'Pangkal lidah, gusi, tenggorokan', 'Qof awal bertitik dua, Ro tebal, lalu Alif Hamzah tegas.', 'Jaga setiap huruf tepat 1 ketuk.', 'Kata kerja dasar'),
            tile('2-1-14', 'ضَرَبَ', 'dhoroba', 'Dhod + Ro + Ba', 'al-lisan', 'Tepi lidah, gusi atas, bibir', 'Dhod tebal dari sisi lidah, Ro tebal, Ba ringan.', 'Perhatikan titik satu di atas Dhod.', 'Kata kerja dasar'),
            tile('2-1-15', 'بَلَغَ', 'balagho', 'Ba + Lam + Ghoin', 'al-halq', 'Bibir, ujung lidah, tenggorokan atas', 'Lam di tengah menjulang ke atas menyambung ke Ghoin akhir.', 'Jangan menukar Lam tengah dengan Alif.', 'Bentuk tengah Lam'),
          ],
          [
            tile('2-1-16', 'نَظَرَ', 'nazhoro', 'Nun + Zho + Ro', 'al-lisan', 'Ujung lidah tipis ke tebal', 'Nun tipis, Zho tebal di ujung gigi, Ro tebal.', 'Jangan menipiskan Zho menjadi Za.', 'Evaluasi Hal. 1 Jilid 2'),
            tile('2-1-17', 'شَكَرَ', 'syakaro', 'Syin + Kaf + Ro', 'al-lisan', 'Tengah, pangkal, ujung lidah', 'Kaf di tengah memiliki garis miring khas sebelum Ro.', 'Baca lancar tanpa terputus: sya-ka-ro.', 'Evaluasi Hal. 1 Jilid 2'),
            tile('2-1-18', 'كَسَبَ', 'kasaba', 'Kaf + Sin + Ba', 'al-lisan', 'Pangkal lidah, ujung lidah, bibir', 'Penutup Hal. 1: baca cepat, pendek, dan tegas.', 'Jangan menyeret huruf akhir.', 'Evaluasi Hal. 1 Jilid 2'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'جَحَخَ  —  فَقَكَ',
        topicTitle: 'Bentuk Tengah Huruf Jim, Ha, Kho, \'Ain',
        instruction: 'Perhatikan perubahan bentuk huruf di tengah kata, terutama \'Ain (ـعـ) dan Ha (ـهـ).',
        rows: [
          [
            tile('2-2-1', 'جَعَلَ', 'ja\'ala', 'Jim + \'Ain + Lam', 'al-halq', 'Tengah lidah ke tengah tenggorokan', 'Perhatikan \'Ain di tengah berbentuk segitiga tertutup (ـعـ).', 'Jangan tertukar dengan huruf Fa atau Mim.', 'Bentuk tengah \'Ain'),
            tile('2-2-2', 'فَتَحَ', 'fataha', 'Fa + Ta + Ha', 'al-halq', 'Bibir, ujung lidah, tengah tenggorokan', 'Akhiri dengan Ha pedas (حَ) yang jernih dari tengah tenggorokan.', 'Jangan tergesa melewatkan makhraj Ha.', 'Bentuk akhir Ha'),
            tile('2-2-3', 'ذَهَبَ', 'dzahaba', 'Dzal + Ha + Ba', 'al-halq', 'Ujung lidah, pangkal tenggorokan, bibir', 'Ha besar (هَ) di awal/tengah keluar ringan dari pangkal tenggorokan.', 'Dzal tidak dapat menyambung ke kiri.', 'Huruf pemutus sambungan'),
          ],
          [
            tile('2-2-4', 'خَلَقَ', 'kholaqo', 'Kho + Lam + Qof', 'al-halq', 'Tenggorokan atas & lidah', 'Kho tebal, Lam tipis, lalu Qof tebal: kho-la-qo.', 'Jaga Lam tetap tipis di antara dua huruf tebal.', 'Kontras tebal-tipis'),
            tile('2-2-5', 'سَجَدَ', 'sajada', 'Sin + Jim + Dal', 'al-lisan', 'Lidah depan & tengah', 'Sin berdesis ringan, Jim mantap, Dal jelas.', 'Pastikan tiga ketukan seragam.', 'Latihan sambung'),
            tile('2-2-6', 'غَفَرَ', 'ghofaro', 'Ghoin + Fa + Ro', 'al-halq', 'Tenggorokan atas ke bibir', 'Gho tebal, Fa ringan, Ro tebal.', 'Perhatikan titik satu di atas Ghoin.', 'Latihan sambung'),
          ],
          [
            tile('2-2-7', 'جَلَسَ', 'jalasa', 'Jim + Lam + Sin', 'al-lisan', 'Tengah lidah ke ujung lidah', 'Jim awal kehilangan ekor bawahnya, diikuti Lam tinggi dan Sin akhir.', 'Baca cepat 1-1-1: ja-la-sa.', 'Bentuk awal Jim'),
            tile('2-2-8', 'حَمَدَ', 'hamada', 'Ha + Mim + Dal', 'al-halq', 'Tengah tenggorokan, bibir, ujung lidah', 'Ha pedas awal bersih, Mim bulat di tengah, Dal jelas.', 'Jangan membaca Ha pedas seperti Ha besar.', 'Bentuk tengah Mim'),
            tile('2-2-9', 'دَخَلَ', 'dakhola', 'Dal + Kho + Lam', 'al-halq', 'Ujung lidah ke tenggorokan atas', 'Dal tidak menyambung ke kiri, lalu Kho tebal menyambung ke Lam.', 'Jaga ketebalan Kho saja, Dal dan Lam tetap tipis.', 'Huruf pemutus sambungan'),
          ],
          [
            tile('2-2-10', 'خَرَجَ', 'khoroja', 'Kho + Ro + Jim', 'al-halq', 'Tenggorokan atas, gusi, tengah lidah', 'Kho dan Ro tebal, akhiri Jim utuh yang mantap.', 'Pastikan Jim tidak dibaca seperti Zai.', 'Bentuk akhir Jim'),
            tile('2-2-11', 'عَمَلَ', '\'amala', '\'Ain + Mim + Lam', 'al-halq', 'Tengah tenggorokan ke bibir', '\'Ain awal terbuka di kanan, Mim di tengah, Lam di akhir.', 'Jernihkan bunyi \'Ain agar berbeda dari Alif.', 'Bentuk awal \'Ain'),
            tile('2-2-12', 'جَمَعَ', 'jama\'a', 'Jim + Mim + \'Ain', 'al-halq', 'Tengah lidah, bibir, tenggorokan', 'Perhatikan bentuk \'Ain akhir (ـع) kembali memiliki ekor melengkung.', 'Jangan melewatkan bunyi \'Ain di akhir kata.', 'Bentuk akhir \'Ain'),
          ],
          [
            tile('2-2-13', 'فَعَلَ', 'fa\'ala', 'Fa + \'Ain + Lam', 'al-halq', 'Bibir bawah ke tengah tenggorokan', 'Fa awal bertitik satu di atas, \'Ain tengah berbentuk segitiga tertutup.', 'Jangan tertukar bentuk Fa dengan \'Ain tengah.', 'Kontras Fa & \'Ain'),
            tile('2-2-14', 'قَتَلَ', 'qotala', 'Qof + Ta + Lam', 'al-lisan', 'Pangkal lidah ke ujung lidah', 'Qof tebal di awal, lalu Ta dan Lam tipis.', 'Perhatikan dua titik Qof di awal kata.', 'Bentuk awal Qof'),
            tile('2-2-15', 'سَأَلَ', 'sa-ala', 'Sin + Hamzah + Lam', 'al-lisan', 'Ujung lidah & pangkal tenggorokan', 'Putus tegas pada Alif Hamzah di tengah: sa - a - la.', 'Jangan meleburkan "sa-a" menjadi panjang.', 'Hamzah di tengah kata'),
          ],
          [
            tile('2-2-16', 'نَفَعَ', 'nafa\'a', 'Nun + Fa + \'Ain', 'al-halq', 'Ujung lidah, bibir, tenggorokan', 'Nun tipis, Fa ringan di tengah, \'Ain bening di akhir.', 'Jaga tempo pendek seragam 1-1-1.', 'Evaluasi Hal. 2 Jilid 2'),
            tile('2-2-17', 'حَضَرَ', 'hadhoro', 'Ha + Dhod + Ro', 'al-halq', 'Tengah tenggorokan ke lidah tebal', 'Ha bersih (tipis), lalu Dhod dan Ro tebal.', 'Jangan menebalkan huruf Ha di awal.', 'Evaluasi Hal. 2 Jilid 2'),
            tile('2-2-18', 'شَهَدَ', 'syahada', 'Syin + Ha + Dal', 'al-halq', 'Tengah lidah, pangkal tenggorokan, ujung lidah', 'Perhatikan bentuk Ha besar di tengah (ـهـ) menyerupai simpul pita.', 'Bedakan Ha besar (ه) dengan Ha pedas (ح).', 'Bentuk tengah Ha'),
          ],
        ],
      },
      {
        pageNumber: 3,
        topicArabic: 'بَا  —  تَا  —  جَا',
        topicTitle: 'Bacaan Panjang Mad Thabi\'i (Fathah + Alif)',
        instruction: 'Setiap Fathah yang diikuti Alif mati dibaca panjang tepat 2 harakat (1 ayunan suara).',
        rows: [
          [
            tile('2-3-1', 'بَا', 'baa', 'Ba Mad Alif', 'al-jauf', 'Rongga mulut (Al-Jauf)', 'Tahan bunyi vokal "a" sepanjang 2 ketukan lembut tanpa menyentak akhir suara.', 'Jangan terlalu pendek (1 ketuk) atau terlalu panjang (4 ketuk).', 'Mad Thabi\'i (2 harakat)'),
            tile('2-3-2', 'تَا', 'taa', 'Ta Mad Alif', 'al-jauf', 'Ujung lidah ke rongga mulut', 'Ucapkan "ta" lalu alirkan bunyi "a" stabil 2 harakat.', 'Hindari menambahkan bunyi hamzah di ujung.', 'Mad Thabi\'i (2 harakat)'),
            tile('2-3-3', 'قَالَ', 'qoola', 'Qof Mad + Lam', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Panjangkan "qoo" 2 harakat, lalu akhiri "la" pendek 1 harakat.', 'Jangan ikut memanjangkan huruf "la".', 'Panjang (2) + Pendek (1)'),
          ],
          [
            tile('2-3-4', 'كَانَ', 'kaana', 'Kaf Mad + Nun', 'al-jauf', 'Pangkal lidah ringan & rongga mulut', 'Kaa panjang 2 ketuk, na pendek 1 ketuk.', 'Bedakan tipisnya "kaana" dengan tebalnya "qoola".', 'Panjang (2) + Pendek (1)'),
            tile('2-3-5', 'صَامَ', 'shooma', 'Shod Mad + Mim', 'al-jauf', 'Desis tebal & rongga mulut', 'Shoo dibaca tebal panjang 2 harakat, ma pendek.', 'Jaga konsistensi tebal sepanjang bunyi mad.', 'Mad Tafkhim'),
            tile('2-3-6', 'جَاهَدَ', 'jaahada', 'Jim Mad + Ha + Dal', 'al-jauf', 'Tengah lidah & rongga mulut', 'Jaa (2 ketuk) — ha (1 ketuk) — da (1 ketuk).', 'Jangan memanjangkan "ha" di tengah.', 'Kombinasi panjang-pendek'),
          ],
          [
            tile('2-3-7', 'جَا', 'jaa', 'Jim Mad Alif', 'al-jauf', 'Tengah lidah ke rongga mulut', 'Alirkan bunyi "jaa" stabil 2 harakat.', 'Jangan menyentak akhir bunyi mad.', 'Mad Thabi\'i (2 harakat)'),
            tile('2-3-8', 'مَا', 'maa', 'Mim Mad Alif', 'al-jauf', 'Bibir ke rongga mulut', 'Ucapkan "maa" bersih 2 ketukan tanpa dengung berlebih.', 'Pastikan tidak terlalu pendek.', 'Mad Thabi\'i (2 harakat)'),
            tile('2-3-9', 'لَا', 'laa', 'Lam-Alif Mad', 'al-jauf', 'Ujung lidah ke rongga mulut', 'Kenali bentuk gabungan Lam + Alif (لَا), dibaca panjang 2 harakat.', 'Jangan bingung dengan bentuk silang Lam-Alif.', 'Bentuk khusus Lam-Alif'),
          ],
          [
            tile('2-3-10', 'خَافَ', 'khoofa', 'Kho Mad + Fa', 'al-jauf', 'Tenggorokan atas & rongga mulut', 'Khoo dibaca tebal panjang 2 harakat, fa pendek 1 harakat.', 'Jangan menipiskan bunyi Kho saat dipanjangkan.', 'Mad Tafkhim'),
            tile('2-3-11', 'نَامَ', 'naama', 'Nun Mad + Mim', 'al-jauf', 'Ujung lidah & rongga mulut', 'Naa panjang 2 ketuk, ma pendek 1 ketuk.', 'Jangan ikut memanjangkan "ma".', 'Panjang (2) + Pendek (1)'),
            tile('2-3-12', 'طَابَ', 'thooba', 'Tho Mad + Ba', 'al-jauf', 'Lidah tebal & rongga mulut', 'Thoo tebal panjang 2 harakat, ba tipis 1 harakat.', 'Jangan memonyongkan bibir pada Tho.', 'Mad Tafkhim'),
          ],
          [
            tile('2-3-13', 'ذَاقَ', 'dzaaqo', 'Dzal Mad + Qof', 'al-jauf', 'Ujung gigi & rongga mulut', 'Dzaa lembut panjang 2 ketuk, qo tebal 1 ketuk.', 'Jangan membaca Dzal seperti Za.', 'Panjang (2) + Pendek (1)'),
            tile('2-3-14', 'غَابَ', 'ghooba', 'Ghoin Mad + Ba', 'al-jauf', 'Tenggorokan atas & rongga mulut', 'Ghoo tebal lembut 2 harakat, ba pendek 1 harakat.', 'Jaga kemurnian vokal panjang.', 'Mad Tafkhim'),
            tile('2-3-15', 'سَارَ', 'saaro', 'Sin Mad + Ro', 'al-jauf', 'Ujung lidah & rongga mulut', 'Saa tipis panjang 2 harakat, ro tebal 1 harakat.', 'Jangan menebalkan Sin karena diikuti Ro.', 'Kontras tipis-tebal Mad'),
          ],
          [
            tile('2-3-16', 'قَاتَلَ', 'qootala', 'Qof Mad + Ta + Lam', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Qoo (2 ketuk) — ta (1) — la (1).', 'Jaga "ta-la" tetap pendek cepat.', 'Evaluasi Hal. 3 Jilid 2'),
            tile('2-3-17', 'بَارَكَ', 'baaroka', 'Ba Mad + Ro + Kaf', 'al-jauf', 'Bibir, rongga mulut, lidah', 'Baa (2) — ro (1) — ka (1).', 'Bedakan panjang di awal dengan dua huruf pendek di akhir.', 'Evaluasi Hal. 3 Jilid 2'),
            tile('2-3-18', 'هَاجَرَ', 'haajaro', 'Ha Mad + Jim + Ro', 'al-jauf', 'Pangkal tenggorokan & rongga mulut', 'Haa lega panjang 2 ketuk, ja-ro pendek 1-1.', 'Jangan memanjangkan suku kata akhir.', 'Evaluasi Hal. 3 Jilid 2'),
          ],
        ],
      },
      {
        pageNumber: 4,
        topicArabic: 'بَ بَا  —  كَتَبَا',
        topicTitle: 'Membedakan Pendek dan Panjang & Fathah Berdiri',
        instruction: 'Latih kepekaan membedakan 1 harakat vs 2 harakat, termasuk tanda Fathah berdiri (ـٰ).',
        rows: [
          [
            tile('2-4-1', 'بَ بَا', 'ba - baa', 'Kontras pendek & panjang', 'al-jauf', 'Bibir & rongga mulut', 'Pertama singkat 1 ketuk (ba), kedua mengalir 2 ketuk (baa).', 'Pastikan perbedaan durasi terdengar jelas.', 'Kontras 1 vs 2 harakat'),
            tile('2-4-2', 'مَا لَكَ', 'maa laka', 'Mim Mad + Lam + Kaf', 'al-jauf', 'Bibir & rongga mulut', 'Maa (2 ketuk), la (1 ketuk), ka (1 ketuk).', 'Jangan dibaca "ma laaka".', 'Mad di awal kata'),
            tile('2-4-3', 'مٰلِكَ', 'maalika', 'Fathah berdiri (Alif Khanjariyah)', 'al-jauf', 'Rongga mulut (Al-Jauf)', 'Tanda garis tegak kecil di atas huruf berfungsi sama dengan Alif Mad (2 harakat).', 'Sering terlewat pendek oleh pemula; perhatikan harakat berdiri.', 'Mad Fathah Berdiri (2 harakat)'),
          ],
          [
            tile('2-4-4', 'كِتٰبَ', 'kitaaba', 'Mad di tengah kata', 'al-jauf', 'Rongga mulut', 'Ki pendek, taa panjang 2 harakat karena fathah berdiri, ba pendek.', 'Jaga keselarasan ritme.', 'Fathah berdiri tengah'),
            tile('2-4-5', 'هٰذَا', 'haadzaa', 'Dua Mad berturut-turut', 'al-jauf', 'Tenggorokan & rongga mulut', 'Haa (2 ketuk) dan dzaa (2 ketuk), keduanya dibaca panjang.', 'Jangan memendekkan suku kata pertama.', 'Ganda 2-2 harakat'),
            tile('2-4-6', 'وَمَا كَسَبَ', 'wamaa kasaba', 'Evaluasi Jilid 2', 'al-jauf', 'Rangkaian kalimat pendek', 'Wa (1) - maa (2) - ka (1) - sa (1) - ba (1).', 'Teliti mana huruf yang ada Alif Mad dan mana yang tidak.', 'Evaluasi Jilid 2'),
          ],
          [
            tile('2-4-7', 'تَ تَا', 'ta - taa', 'Kontras Ta pendek & panjang', 'al-jauf', 'Ujung lidah & rongga mulut', 'Ta (1 ketuk) lalu Taa (2 ketuk) dengan perbedaan durasi tegas.', 'Jangan memanjangkan suku kata pertama.', 'Kontras 1 vs 2 harakat'),
            tile('2-4-8', 'نَ نَا', 'na - naa', 'Kontras Nun pendek & panjang', 'al-jauf', 'Ujung lidah & rongga mulut', 'Na singkat (1), naa mengalir (2).', 'Pastikan suara bersih tidak sengau.', 'Kontras 1 vs 2 harakat'),
            tile('2-4-9', 'كَتَبَا', 'katabaa', 'Mad di akhir kata', 'al-jauf', 'Rongga mulut', 'Ka (1) — ta (1) — baa (2 ketuk di akhir).', 'Jangan memanjangkan "ka" atau "ta".', 'Mad di akhir kata'),
          ],
          [
            tile('2-4-10', 'جَعَلَا', 'ja\'alaa', 'Mad Lam-Alif di akhir', 'al-jauf', 'Tengah lidah & rongga mulut', 'Ja (1) — \'a (1) — laa (2).', 'Perhatikan bentuk Lam-Alif di akhir kata.', 'Mad di akhir kata'),
            tile('2-4-11', 'ذٰلِكَ', 'dzaalika', 'Fathah berdiri di awal', 'al-jauf', 'Ujung gigi & rongga mulut', 'Dzaa (2 ketuk karena fathah berdiri) — li (1) — ka (1).', 'Sering terlewat pendek; teliti tanda garis tegak di atas Dzal.', 'Mad Fathah Berdiri'),
            tile('2-4-12', 'سَلٰمَ', 'salaama', 'Fathah berdiri pada Lam', 'al-jauf', 'Ujung lidah & rongga mulut', 'Sa (1) — laa (2) — ma (1).', 'Pastikan "sa" dan "ma" tetap pendek.', 'Mad Fathah Berdiri'),
          ],
          [
            tile('2-4-13', 'صِرٰطَ', 'shirootho', 'Fathah berdiri pada Ro', 'al-jauf', 'Lidah tebal & rongga mulut', 'Shi (1) — roo (2 tebal) — tho (1 tebal).', 'Jaga ketebalan Shod, Ro, dan Tho.', 'Mad Fathah Berdiri'),
            tile('2-4-14', 'غَفَارَا', 'ghofaaroo', 'Dua Mad di tengah & akhir', 'al-jauf', 'Tenggorokan atas & rongga mulut', 'Gho (1) — faa (2) — roo (2).', 'Jangan memanjangkan huruf pertama.', 'Dua Mad dalam satu kata'),
            tile('2-4-15', 'عِبَادَ', '\'ibaada', 'Mad di tengah kata', 'al-jauf', 'Tengah tenggorokan & rongga mulut', '\'I (1) — baa (2) — da (1).', 'Jaga kejelasan \'Ain Kasrah di awal.', 'Panjang di tengah'),
          ],
          [
            tile('2-4-16', 'مَا خَلَقَ', 'maa kholaqo', 'Kalimat pendek Mad awal', 'al-jauf', 'Rongga mulut & tenggorokan', 'Maa (2) — kho (1) — la (1) — qo (1).', 'Jangan ikut memanjangkan "kho" atau "la".', 'Evaluasi Jilid 2'),
            tile('2-4-17', 'فَخَافَ', 'fakhoofa', 'Fa + Kho Mad + Fa', 'al-jauf', 'Bibir & tenggorokan atas', 'Fa (1) — khoo (2 tebal) — fa (1).', 'Bedakan cepat pendek-panjang-pendek.', 'Evaluasi Jilid 2'),
            tile('2-4-18', 'وَقَالَ لَكَ', 'waqoola laka', 'Evaluasi akhir Jilid 2', 'al-jauf', 'Rangkaian kalimat pendek', 'Wa (1) — qoo (2) — la (1) — la (1) — ka (1).', 'Siap lanjut Ujian Jilid 2!', 'Evaluasi Jilid 2'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex2-1',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana bacaan huruf bersambung berikut?',
        arabicDisplay: 'جَعَلَ',
        ttsText: 'جَعَلَ',
        options: [
          { id: 'a', label: 'ja - fa - la' },
          { id: 'b', label: 'ja - \'a - la' },
          { id: 'c', label: 'ha - \'a - la' },
          { id: 'd', label: 'ja - ma - la' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Huruf di tengah berbentuk segitiga tertutup adalah \'Ain (ـعـ), sehingga dibaca ja - \'a - la.',
      },
      {
        id: 'ex2-2',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan panjang-pendeknya lalu pilih tulisan yang tepat:',
        ttsText: 'قَالَ',
        options: [
          { id: 'a', label: 'qola (pendek semua)', arabic: 'قَلَ' },
          { id: 'b', label: 'qoola (Qof panjang)', arabic: 'قَالَ' },
          { id: 'c', label: 'qolaa (Lam panjang)', arabic: 'قَلَا' },
          { id: 'd', label: 'kaana', arabic: 'كَانَ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Karena Qof diikuti Alif Mad (قَا), suku kata pertama dibaca panjang 2 harakat: qoo-la.',
      },
      {
        id: 'ex2-3',
        type: 'makhraj-check',
        prompt: 'Berapa panjang bacaan Mad Thabi\'i (Fathah diikuti Alif atau Fathah berdiri)?',
        arabicDisplay: 'بَا  /  هٰذَا',
        ttsText: 'هٰذَا',
        options: [
          { id: 'a', label: '1 harakat (pendek cepat)' },
          { id: 'b', label: '2 harakat (1 ayunan stabil)' },
          { id: 'c', label: '6 harakat wajib' },
          { id: 'd', label: 'Dengung di hidung' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Mad Thabi\'i selalu dibaca panjang tepat 2 harakat (tidak lebih pendek dan tidak berlebihan).',
      },
      {
        id: 'ex2-4',
        type: 'arabic-to-latin',
        prompt: 'Pilih bacaan dengan panjang-pendek yang akurat:',
        arabicDisplay: 'وَمَا كَسَبَ',
        ttsText: 'وَمَا كَسَبَ',
        options: [
          { id: 'a', label: 'waa ma kasaba' },
          { id: 'b', label: 'wa maa kasaba' },
          { id: 'c', label: 'wa ma kaasaba' },
          { id: 'd', label: 'wa maa kasabaa' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Hanya huruf Mim yang diikuti Alif Mad (مَا), sehingga dibaca wa-maa ka-sa-ba.',
      },
      {
        id: 'ex2-5',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan audio lalu pilih kata bersambung yang benar:',
        ttsText: 'خَلَقَ',
        options: [
          { id: 'a', label: 'halaka', arabic: 'حَلَكَ' },
          { id: 'b', label: 'kholaqo', arabic: 'خَلَقَ' },
          { id: 'c', label: 'jalasa', arabic: 'جَلَسَ' },
          { id: 'd', label: 'kholaaqo', arabic: 'خَلَاقَ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Ketiga huruf pendek berturut-turut: Kho (خَ) + Lam (لَ) + Qof (قَ) = kho-la-qo.',
      },
    ],
  },

  // ==========================================
  // IQRO' JILID 3
  // ==========================================
  {
    level: 3,
    title: 'Jilid 3',
    subtitle: 'Harakat Kasrah (i), Dhammah (u), & Mad Ya/Waw',
    summary: 'Menguasai vokal "i" (Kasrah) dan "u" (Dhammah) serta bacaan panjang 2 harakat dengan Ya Sukun dan Waw Sukun.',
    examTimeLimitSeconds: 120,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'بِ  —  تِ  —  ثِ  —  جِ',
        topicTitle: 'Pengenalan Harakat Kasrah (Bunyi "i")',
        instruction: 'Kasrah berada di bawah huruf. Tarik rahang bawah sedikit agar bunyi "i" terdengar jernih, bukan "e".',
        rows: [
          [
            tile('3-1-1', 'بِ', 'bi', 'Ba Kasrah', 'asy-syafatan', 'Kedua bibir', 'Ucapkan "bi" tegas dan pendek dengan menurunkan rahang bawah.', 'Jangan terdengar miring menjadi "be".', 'Kasrah (1 harakat)'),
            tile('3-1-2', 'بَ بِ', 'ba - bi', 'Kontras Fathah & Kasrah', 'asy-syafatan', 'Kedua bibir', 'Latih perpindahan mulut terbuka (ba) lalu rahang turun (bi).', 'Jaga tempo tetap pendek.', 'Fathah + Kasrah'),
            tile('3-1-3', 'عَلِمَ', '\'alima', '\'Ain + Lam Kasrah + Mim', 'al-halq', 'Tenggorokan & lidah', 'Baca rata 1-1-1: \'a - li - ma.', 'Jangan memanjangkan "li".', 'Kombinasi Fathah-Kasrah'),
          ],
          [
            tile('3-1-4', 'سَمِعَ', 'sami\'a', 'Sin + Mim Kasrah + \'Ain', 'al-halq', 'Lidah, bibir, tenggorokan', 'Perhatikan kejernihan \'Ain di akhir kata.', 'Hindari memendekkan makhraj \'Ain.', 'Kombinasi Fathah-Kasrah'),
            tile('3-1-5', 'شَهِدَ', 'syahida', 'Syin + Ha Kasrah + Dal', 'al-halq', 'Tengah lidah & pangkal tenggorokan', 'Sya menyebar lembut, hi dari pangkal tenggorokan, da jelas.', 'Jangan tertukar Ha besar dan Ha kecil.', 'Kata berharakat Kasrah'),
            tile('3-1-6', 'رَحِمَ', 'rohima', 'Ro + Ha Kasrah + Mim', 'al-halq', 'Ujung lidah & tengah tenggorokan', 'Ro tebal, hi bersih dari tengah tenggorokan, ma ringan.', 'Jangan dibaca "re-hi-ma".', 'Kata berharakat Kasrah'),
          ],
          [
            tile('3-1-7', 'تِ', 'ti', 'Ta Kasrah', 'al-lisan', 'Ujung lidah & rahang turun', 'Tarik rahang bawah ringan sehingga berbunyi "ti" jernih, bukan "te".', 'Jangan dipanjangkan menjadi "tii".', 'Kasrah (1 harakat)'),
            tile('3-1-8', 'تَ تِ', 'ta - ti', 'Kontras Fathah & Kasrah', 'al-lisan', 'Ujung lidah', 'Buka mulut pada "ta", lalu turunkan rahang pada "ti".', 'Jaga tempo pendek 1-1 ketuk.', 'Fathah + Kasrah'),
            tile('3-1-9', 'جَ جِ', 'ja - ji', 'Kontras Jim Fathah-Kasrah', 'al-lisan', 'Tengah lidah', 'Ucapkan "ja" lalu "ji" dengan makhraj tengah lidah yang mantap.', 'Jangan melunakkan Jim menjadi "za".', 'Fathah + Kasrah'),
          ],
          [
            tile('3-1-10', 'حَمِدَ', 'hamida', 'Ha + Mim Kasrah + Dal', 'al-halq', 'Tengah tenggorokan, bibir, ujung lidah', 'Ha pedas bersih, mi jernih pendek, da tegas.', 'Jangan dibaca "ha-me-da".', 'Kata berharakat Kasrah'),
            tile('3-1-11', 'عَمِلَ', '\'amila', '\'Ain + Mim Kasrah + Lam', 'al-halq', 'Tengah tenggorokan & bibir', '\'A bening, mi pendek, la ringan.', 'Jangan memanjangkan "mi".', 'Kata berharakat Kasrah'),
            tile('3-1-12', 'فَهِمَ', 'fahima', 'Fa + Ha Kasrah + Mim', 'al-halq', 'Bibir bawah & pangkal tenggorokan', 'Fa ringan, hi dari pangkal tenggorokan, ma pendek.', 'Bedakan Ha besar (ه) dengan Ha pedas (ح).', 'Kata berharakat Kasrah'),
          ],
          [
            tile('3-1-13', 'بَخِلَ', 'bakhila', 'Ba + Kho Kasrah + Lam', 'al-halq', 'Bibir & tenggorokan atas', 'Kho berharakat Kasrah ketebalannya lebih ringan dibanding Fathah.', 'Tetap jaga makhraj Kho agar tidak jadi Ha.', 'Kasrah pada huruf tebal'),
            tile('3-1-14', 'قَدِمَ', 'qodima', 'Qof + Dal Kasrah + Mim', 'al-lisan', 'Pangkal lidah & ujung lidah', 'Qo tebal, di jernih pendek, ma ringan.', 'Jangan menyeret huruf akhir.', 'Kombinasi Fathah-Kasrah'),
            tile('3-1-15', 'شَرِبَ', 'syariba', 'Syin + Ro Kasrah + Ba', 'al-lisan', 'Tengah & ujung lidah', 'Ingat: Ro berharakat Kasrah (رِ) dibaca tipis (tarqiq): sya-ri-ba.', 'Jangan menebalkan Ro yang berharakat Kasrah.', 'Ro Kasrah Tipis (Tarqiq)'),
          ],
          [
            tile('3-1-16', 'إِبِلِ', 'ibili', 'Tiga Kasrah berturut-turut', 'al-halq', 'Tenggorokan, bibir, ujung lidah', 'Jaga ketiganya jernih "i - bi - li" tanpa miring ke "e".', 'Tetap 1 ketuk per huruf.', 'Evaluasi Kasrah Hal. 1'),
            tile('3-1-17', 'لَعِبَ', 'la\'iba', 'Lam + \'Ain Kasrah + Ba', 'al-halq', 'Ujung lidah & tengah tenggorokan', 'La ringan, \'i bening dari tengah tenggorokan, ba mantap.', 'Jangan menyamakan \'Ain Kasrah dengan Alif Kasrah.', 'Evaluasi Kasrah Hal. 1'),
            tile('3-1-18', 'ضَحِكَ', 'dhohika', 'Dhod + Ha Kasrah + Kaf', 'al-halq', 'Tepi lidah & tengah tenggorokan', 'Dho tebal, hi pedas tipis, ka ringan.', 'Jangan memanjangkan suku kata mana pun.', 'Evaluasi Kasrah Hal. 1'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'بِي  —  تِي  —  فِي',
        topicTitle: 'Mad Thabi\'i Kasrah + Ya Sukun (ii)',
        instruction: 'Kasrah yang diikuti Ya Sukun dibaca panjang 2 harakat (ii) mengalir di rongga mulut.',
        rows: [
          [
            tile('3-2-1', 'فِي', 'fii', 'Fa Kasrah + Ya Mad', 'al-jauf', 'Rongga mulut (Al-Jauf)', 'Tahan bunyi "ii" selama 2 harakat dengan jernih.', 'Jangan menyentak di akhir bacaan.', 'Mad Ya (2 harakat)'),
            tile('3-2-2', 'سَمِيعٌ', 'samii\'un', 'Mad Ya di tengah kata', 'al-jauf', 'Rongga mulut', 'Sa (1) - mii (2) - \'un (1).', 'Jaga "sa" tetap pendek.', 'Mad Ya tengah'),
            tile('3-2-3', 'كَرِيمِ', 'kariimi', 'Kaf + Ro Mad Ya + Mim', 'al-jauf', 'Ujung lidah & rongga mulut', 'Ro berharakat Kasrah dibaca tipis (tarqiq) lalu dipanjangkan 2 harakat: ka-rii-mi.', 'Ingat: Ro Kasrah dibaca tipis, bukan tebal.', 'Ro Tarqiq + Mad Ya'),
          ],
          [
            tile('3-2-4', 'دِينِي', 'diinii', 'Dua Mad Ya berturut-turut', 'al-jauf', 'Rongga mulut', 'Dii (2 ketuk) — nii (2 ketuk).', 'Jangan mempercepat suku kata kedua.', 'Mad Ya ganda'),
            tile('3-2-5', 'بِهِۦ', 'bihii', 'Kasrah berdiri / Ha Dhomir', 'al-jauf', 'Pangkal tenggorokan & rongga mulut', 'Tanda kasrah berdiri di bawah huruf juga dibaca panjang 2 harakat.', 'Perhatikan tanda garis tegak di bawah huruf.', 'Kasrah berdiri (2 harakat)'),
            tile('3-2-6', 'فِي جِيدِهَا', 'fii jiidihaa', 'Latihan Mad Ya & Alif', 'al-jauf', 'Rongga mulut', 'Fii (2) - jii (2) - di (1) - haa (2).', 'Pastikan "di" tetap pendek 1 ketuk.', 'Kombinasi Mad'),
          ],
          [
            tile('3-2-7', 'بِي', 'bii', 'Ba Mad Ya', 'al-jauf', 'Bibir & rongga mulut', 'Alirkan bunyi "bii" murni 2 harakat tanpa miring ke "be".', 'Jangan memotong suara terlalu cepat.', 'Mad Ya (2 harakat)'),
            tile('3-2-8', 'تِي', 'tii', 'Ta Mad Ya', 'al-jauf', 'Ujung lidah & rongga mulut', 'Tahan bunyi "tii" 2 ketukan lembut.', 'Jaga posisi rahang bawah turun.', 'Mad Ya (2 harakat)'),
            tile('3-2-9', 'قِيلَ', 'qiila', 'Qof Mad Ya + Lam', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Qii panjang 2 harakat, la pendek 1 harakat.', 'Jangan ikut memanjangkan "la".', 'Panjang (2) + Pendek (1)'),
          ],
          [
            tile('3-2-10', 'عَلِيمُ', '\'aliimu', '\'Ain + Lam Mad Ya + Mim', 'al-jauf', 'Tenggorokan & rongga mulut', '\'A (1) — lii (2) — mu (1).', 'Jaga "\'a" dan "mu" tetap pendek 1 ketuk.', 'Mad Ya tengah'),
            tile('3-2-11', 'حَكِيمِ', 'hakiimi', 'Ha + Kaf Mad Ya + Mim', 'al-jauf', 'Tengah tenggorokan & rongga mulut', 'Ha pedas bersih (1), kii (2), mi (1).', 'Jangan membaca Ha seperti Kho.', 'Mad Ya tengah'),
            tile('3-2-12', 'بَصِيرِ', 'bashiiri', 'Ba + Shod Mad Ya + Ro', 'al-jauf', 'Lidah tebal & rongga mulut', 'Ba (1) — shii tebal (2) — ri tipis (1).', 'Ingat Ro Kasrah di akhir dibaca tipis.', 'Mad Ya + Ro Tarqiq'),
          ],
          [
            tile('3-2-13', 'مَجِيدِ', 'majiidi', 'Mim + Jim Mad Ya + Dal', 'al-jauf', 'Tengah lidah & rongga mulut', 'Ma (1) — jii (2) — di (1).', 'Jaga ketegasan huruf Jim dan Dal.', 'Mad Ya tengah'),
            tile('3-2-14', 'قَدِيرِ', 'qodiiri', 'Qof + Dal Mad Ya + Ro', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Qo tebal (1), dii (2), ri tipis (1).', 'Jangan menebalkan "ri" di akhir.', 'Mad Ya tengah'),
            tile('3-2-15', 'سَبِيلِ', 'sabiili', 'Sin + Ba Mad Ya + Lam', 'al-jauf', 'Ujung lidah & rongga mulut', 'Sa (1) — bii (2) — li (1).', 'Pastikan desis Sin tetap tipis ringan.', 'Mad Ya tengah'),
          ],
          [
            tile('3-2-16', 'فِيهَا', 'fiihaa', 'Mad Ya diikuti Mad Alif', 'al-jauf', 'Rongga mulut', 'Fii (2 ketuk) — haa (2 ketuk) sama panjang.', 'Jangan memendekkan salah satunya.', 'Evaluasi Mad Hal. 2'),
            tile('3-2-17', 'لَطِيفِ', 'lathiifi', 'Lam + Tho Mad Ya + Fa', 'al-jauf', 'Lidah tebal & rongga mulut', 'La tipis (1), thii tebal (2), fi ringan (1).', 'Jangan menebalkan Lam di awal.', 'Evaluasi Mad Hal. 2'),
            tile('3-2-18', 'كَبِيرِ', 'kabiiri', 'Kaf + Ba Mad Ya + Ro', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Ka (1) — bii (2) — ri tipis (1).', 'Jaga "bii" tepat 2 harakat.', 'Evaluasi Mad Hal. 2'),
          ],
        ],
      },
      {
        pageNumber: 3,
        topicArabic: 'بُ  —  تُ  —  بُو  —  تُو',
        topicTitle: 'Harakat Dhammah (u) & Mad Waw (uu)',
        instruction: 'Bulatkan kedua bibir sempurna saat membaca Dhammah ("u"). Jika diikuti Waw Sukun, panjangkan 2 harakat.',
        rows: [
          [
            tile('3-3-1', 'بُ', 'bu', 'Ba Dhammah', 'asy-syafatan', 'Kedua bibir membulat', 'Bulatkan kedua bibir maju ke depan dengan sempurna hingga bunyi "u" murni.', 'Jangan terdengar seperti "bo".', 'Dhammah (1 harakat)'),
            tile('3-3-2', 'كُتُبَ', 'kutuba', 'Dhammah berturut-turut', 'asy-syafatan', 'Bibir membulat', 'Jaga bibir tetap bulat pada ku-tu, lalu buka pada ba.', 'Jangan mengendurkan bibir sebelum selesai Dhammah.', 'Dhammah pendek'),
            tile('3-3-3', 'نُورُ', 'nuuru', 'Nun Mad Waw + Ro', 'al-jauf', 'Rongga mulut & bibir', 'Nuu panjang 2 harakat dengan bibir bulat, ru pendek.', 'Ro berharakat Dhammah dibaca tebal.', 'Mad Waw (2 harakat)'),
          ],
          [
            tile('3-3-4', 'يَقُولُ', 'yaquulu', 'Ya + Qof Mad Waw + Lam', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Ya (1) - quu (2) - lu (1).', 'Jaga ketebalan Qof saat membulatkan bibir.', 'Mad Waw tengah'),
            tile('3-3-5', 'رَسُولُ', 'rosuulu', 'Ro + Sin Mad Waw + Lam', 'al-jauf', 'Lidah & rongga mulut', 'Ro (1) - suu (2) - lu (1).', 'Jangan memanjangkan huruf "lu".', 'Mad Waw tengah'),
            tile('3-3-6', 'تُوبُوا', 'tuubuu', 'Dua Mad Waw berturut-turut', 'al-jauf', 'Rongga mulut', 'Alif setelah Waw Jama\' tidak dibaca (tanda bundar). Baca tuu (2) - buu (2).', 'Abaikan Alif fariqoh di ujung kata.', 'Mad Waw ganda'),
          ],
          [
            tile('3-3-7', 'تُ', 'tu', 'Ta Dhammah', 'asy-syafatan', 'Ujung lidah & bibir bulat', 'Bulatkan kedua bibir penuh untuk bunyi "tu" murni.', 'Jangan terdengar seperti "to".', 'Dhammah (1 harakat)'),
            tile('3-3-8', 'بُو', 'buu', 'Ba Mad Waw', 'al-jauf', 'Bibir bulat & rongga mulut', 'Tahan bunyi "buu" 2 harakat dengan bibir tetap membulat.', 'Jangan melepas bulatan bibir sebelum 2 harakat selesai.', 'Mad Waw (2 harakat)'),
            tile('3-3-9', 'تُو', 'tuu', 'Ta Mad Waw', 'al-jauf', 'Ujung lidah, bibir bulat, rongga mulut', 'Alirkan bunyi "tuu" lembut 2 harakat.', 'Hindari menambahkan bunyi hamzah di akhir.', 'Mad Waw (2 harakat)'),
          ],
          [
            tile('3-3-10', 'رُسُلُ', 'rusulu', 'Tiga Dhammah pendek', 'asy-syafatan', 'Bibir membulat berulang', 'Pertahankan bibir bulat pada ketiga huruf: ru - su - lu (1-1-1).', 'Jangan memanjangkan suku kata mana pun.', 'Dhammah pendek'),
            tile('3-3-11', 'خُلِقَ', 'khuliqo', 'Dhammah + Kasrah + Fathah', 'al-halq', 'Tiga harakat berurutan', 'Latih perpindahan vokal lengkap: khu (bulat) — li (turun) — qo (terbuka).', 'Pastikan setiap vokal jernih dan 1 ketuk.', 'Kombinasi u - i - a'),
            tile('3-3-12', 'كُتِبَ', 'kutiba', 'Kaf Dhammah + Ta Kasrah + Ba', 'al-lisan', 'Tiga harakat berurutan', 'Ku (1) — ti (1) — ba (1) dengan perpindahan bibir lincah.', 'Jangan mencampur bunyi "u" dan "i".', 'Kombinasi u - i - a'),
          ],
          [
            tile('3-3-13', 'غَفُورُ', 'ghofuuru', 'Ghoin + Fa Mad Waw + Ro', 'al-jauf', 'Tenggorokan, bibir, rongga mulut', 'Gho (1) — fuu (2) — ru tebal (1).', 'Ro berharakat Dhammah dibaca tebal.', 'Mad Waw tengah'),
            tile('3-3-14', 'شَكُورُ', 'syakuuru', 'Syin + Kaf Mad Waw + Ro', 'al-jauf', 'Tengah lidah & rongga mulut', 'Sya (1) — kuu (2) — ru (1).', 'Jangan memanjangkan huruf akhir.', 'Mad Waw tengah'),
            tile('3-3-15', 'يَكُونُ', 'yakuunu', 'Ya + Kaf Mad Waw + Nun', 'al-jauf', 'Rongga mulut', 'Ya (1) — kuu (2) — nu (1).', 'Pastikan bibir tetap bulat pada "kuu" dan "nu".', 'Mad Waw tengah'),
          ],
          [
            tile('3-3-16', 'قَالُوا', 'qooluu', 'Mad Alif + Mad Waw', 'al-jauf', 'Rongga mulut', 'Qoo tebal (2) — luu (2); abaikan Alif fariqoh di ujung.', 'Jangan memendekkan salah satu mad.', 'Evaluasi Jilid 3'),
            tile('3-3-17', 'لَهُۥ', 'lahuu', 'Dhammah terbalik (Mad Shilah)', 'al-jauf', 'Pangkal tenggorokan & rongga mulut', 'Tanda Dhammah terbalik / Waw kecil di akhir dibaca panjang 2 harakat: la-huu.', 'Perhatikan tanda Waw kecil di bawah/samping Ha.', 'Dhammah terbalik (2 harakat)'),
            tile('3-3-18', 'يَتُوبُ', 'yatuubu', 'Evaluasi akhir Jilid 3', 'al-jauf', 'Rongga mulut & bibir', 'Ya (1) — tuu (2) — bu (1). Siap lanjut Ujian Jilid 3!', 'Jaga ketepatan panjang 2 harakat di tengah.', 'Evaluasi Jilid 3'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex3-1',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana cara membaca kata berikut dengan tepat?',
        arabicDisplay: 'سَمِعَ',
        ttsText: 'سَمِعَ',
        options: [
          { id: 'a', label: 'sama\'a' },
          { id: 'b', label: 'sami\'a' },
          { id: 'c', label: 'samii\'a' },
          { id: 'd', label: 'sumi\'a' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Mim berharakat Kasrah tanpa Ya Sukun dibaca pendek "mi": sa-mi-\'a.',
      },
      {
        id: 'ex3-2',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan audio lalu pilih kata dengan panjang Mad Waw yang benar:',
        ttsText: 'يَقُولُ',
        options: [
          { id: 'a', label: 'yaqulu', arabic: 'يَقُلُ' },
          { id: 'b', label: 'yaquulu', arabic: 'يَقُولُ' },
          { id: 'c', label: 'yaqiilu', arabic: 'يَقِيلُ' },
          { id: 'd', label: 'yaqoolu', arabic: 'يَقَالُ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Qof Dhammah diikuti Waw Sukun (قُو) dibaca panjang 2 harakat: ya-quu-lu.',
      },
      {
        id: 'ex3-3',
        type: 'makhraj-check',
        prompt: 'Bagaimana posisi bibir yang benar saat melafalkan harakat Dhammah (بُ / كُ)?',
        arabicDisplay: 'كُتُبَ',
        ttsText: 'كُتُبَ',
        options: [
          { id: 'a', label: 'Bibir datar ditarik ke samping' },
          { id: 'b', label: 'Kedua bibir dibulatkan sempurna ke depan' },
          { id: 'c', label: 'Mulut dibuka lebar seperti Fathah' },
          { id: 'd', label: 'Lidah dijepit di antara gigi' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Dhammah wajib membulatkan kedua bibir sempurna agar berbunyi "u" murni, bukan "o".',
      },
      {
        id: 'ex3-4',
        type: 'arabic-to-latin',
        prompt: 'Pilih bacaan yang tepat untuk kalimat pendek berikut:',
        arabicDisplay: 'فِي جِيدِهَا',
        ttsText: 'فِي جِيدِهَا',
        options: [
          { id: 'a', label: 'fi jidiha' },
          { id: 'b', label: 'fii jiidihaa' },
          { id: 'c', label: 'fii jidiihaa' },
          { id: 'd', label: 'fi jiidiha' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Ada tiga Mad Thabi\'i: فِي (fii), جِي (jii), dan هَا (haa). Huruf دِ (di) tetap pendek.',
      },
      {
        id: 'ex3-5',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan pelafalan berikut dan pilih tulisan yang benar:',
        ttsText: 'رَسُولُ',
        options: [
          { id: 'a', label: 'rasulu', arabic: 'رَسُلُ' },
          { id: 'b', label: 'rosuulu', arabic: 'رَسُولُ' },
          { id: 'c', label: 'rasiilu', arabic: 'رَسِيلُ' },
          { id: 'd', label: 'rosuula', arabic: 'رَسُولَ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Ro Fathah (ro) + Sin Mad Waw (suu) + Lam Dhammah (lu) = ro-suu-lu.',
      },
    ],
  },

  // ==========================================
  // IQRO' JILID 4
  // ==========================================
  {
    level: 4,
    title: 'Jilid 4',
    subtitle: 'Tanwin (an-in-un), Sukun (Huruf Mati), & Qalqalah',
    summary: 'Mempelajari bunyi Tanwin (Fathatain, Kasratain, Dhammatain), huruf mati (Sukun), pantulan Qalqalah (ب ج د ط ق), dan huruf Lin.',
    examTimeLimitSeconds: 120,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'بً  —  بٍ  —  بٌ',
        topicTitle: 'Tanwin: Fathatain (an), Kasratain (in), Dhammatain (un)',
        instruction: 'Tanwin menghasilkan bunyi akhiran "n" yang jernih. Baca tegas dan tidak berayun.',
        rows: [
          [
            tile('4-1-1', 'أَحَدًا', 'ahadan', 'Fathatain (an)', 'al-lisan', 'Ujung lidah untuk bunyi N', 'Alif setelah Fathatain adalah pendukung tulisan saat disambung; bunyikan "dan" jernih.', 'Jangan dipanjangkan kecuali saat berhenti (Waqaf).', 'Fathatain (an)'),
            tile('4-1-2', 'عَلِيمٍ', '\'aliimin', 'Kasratain (in)', 'al-lisan', 'Rongga mulut & ujung lidah', '\'A (1) - lii (2) - min (1).', 'Jaga akhiran "in" tetap jernih, bukan "en".', 'Kasratain (in)'),
            tile('4-1-3', 'غَفُورٌ', 'ghofuurun', 'Dhammatain (un)', 'asy-syafatan', 'Bibir membulat ke ujung lidah', 'Gho (1) - fuu (2) - run (1).', 'Bulatkan bibir di "ru" lalu tutup dengan "n".', 'Dhammatain (un)'),
          ],
          [
            tile('4-1-4', 'كِتَابًا', 'kitaaban', 'Mad Alif + Fathatain', 'al-jauf', 'Rongga mulut', 'Ki (1) - taa (2) - ban (1).', 'Pastikan "taa" 2 harakat dan "ban" jelas.', 'Kombinasi Mad & Tanwin'),
            tile('4-1-5', 'رَحِيمٌ', 'rohiimun', 'Mad Ya + Dhammatain', 'al-halq', 'Tengah tenggorokan & rongga mulut', 'Ro (1) - hii (2) - mun (1).', 'Ha pedas tetap bening.', 'Kombinasi Mad & Tanwin'),
            tile('4-1-6', 'سَلَامٍ', 'salaamin', 'Mad Alif + Kasratain', 'al-jauf', 'Lidah & rongga mulut', 'Sa (1) - laa (2) - min (1).', 'Jangan menggeser makhraj Sin.', 'Kombinasi Mad & Tanwin'),
          ],
          [
            tile('4-1-7', 'عَمَلًا', '\'amalan', 'Fathatain di Lam-Alif', 'al-lisan', 'Tengah tenggorokan & ujung lidah', '\'A (1) — ma (1) — lan (1); Alif akhir hanya pendukung Fathatain.', 'Jangan dipanjangkan menjadi "\'amalaan".', 'Fathatain (an)'),
            tile('4-1-8', 'بَلَدٍ', 'baladin', 'Kasratain pada Dal', 'al-lisan', 'Bibir & ujung lidah', 'Ba (1) — la (1) — din (1) dengan bunyi "in" bersih.', 'Jangan terdengar "den".', 'Kasratain (in)'),
            tile('4-1-9', 'كُتُبٌ', 'kutubun', 'Dhammatain pada Ba', 'asy-syafatan', 'Bibir bulat ke ujung lidah', 'Ku (1) — tu (1) — bun (1) tegas tanpa menyeret.', 'Jaga bibir bulat di ketiga huruf.', 'Dhammatain (un)'),
          ],
          [
            tile('4-1-10', 'حَسَنًا', 'hasanan', 'Ha + Sin + Nun Fathatain', 'al-halq', 'Tengah tenggorokan & ujung lidah', 'Ha bersih (1) — sa (1) — nan (1).', 'Pastikan akhiran "-nan" tidak didengungkan.', 'Fathatain (an)'),
            tile('4-1-11', 'لَهَبٍ', 'lahabin', 'Lam + Ha + Ba Kasratain', 'al-halq', 'Pangkal tenggorokan & bibir', 'La (1) — ha lega (1) — bin (1).', 'Jaga ketajaman akhiran "bin".', 'Kasratain (in)'),
            tile('4-1-12', 'صُحُفٌ', 'shuhufun', 'Shod + Ha + Fa Dhammatain', 'al-lisan', 'Lidah tebal, tenggorokan, bibir', 'Shu tebal (1) — hu pedas (1) — fun (1).', 'Jangan menebalkan Ha di tengah.', 'Dhammatain (un)'),
          ],
          [
            tile('4-1-13', 'قَرِيبًا', 'qoriiban', 'Mad Ya + Fathatain', 'al-jauf', 'Pangkal lidah & rongga mulut', 'Qo tebal (1) — rii tipis (2) — ban (1).', 'Ingat Ro Kasrah dibaca tipis.', 'Mad + Fathatain'),
            tile('4-1-14', 'عَظِيمٍ', '\'azhiimin', 'Mad Ya + Kasratain', 'al-halq', 'Tenggorokan & ujung gigi tebal', '\'A (1) — zhii tebal (2) — min (1).', 'Bedakan Zho (ظ) dengan Zai (ز).', 'Mad + Kasratain'),
            tile('4-1-15', 'سَمِيعٌ', 'samii\'un', 'Mad Ya + Dhammatain', 'al-jauf', 'Ujung lidah & tengah tenggorokan', 'Sa (1) — mii (2) — \'un (1).', 'Jaga kejernihan \'Ain di akhir kata.', 'Mad + Dhammatain'),
          ],
          [
            tile('4-1-16', 'رَسُولًا', 'rosuulan', 'Mad Waw + Fathatain', 'al-jauf', 'Lidah & rongga mulut', 'Ro (1) — suu (2) — lan (1).', 'Jaga panjang 2 harakat hanya pada "suu".', 'Evaluasi Tanwin'),
            tile('4-1-17', 'نُورٍ', 'nuurin', 'Mad Waw + Kasratain', 'al-jauf', 'Rongga mulut & ujung lidah', 'Nuu (2) — rin tipis (1).', 'Ro Kasratain dibaca tipis.', 'Evaluasi Tanwin'),
            tile('4-1-18', 'حَكِيمٌ', 'hakiimun', 'Mad Ya + Dhammatain', 'al-halq', 'Tengah tenggorokan & rongga mulut', 'Ha pedas (1) — kii (2) — mun (1).', 'Penutup Hal. 1: baca mantap dan jernih.', 'Evaluasi Tanwin'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'أَبْ  —  أَجْ  —  أَدْ  —  أَطْ  —  أَقْ',
        topicTitle: 'Huruf Sukun & Pantulan Qalqalah (Ba-Ju-Di-To-Qo)',
        instruction: 'Khusus 5 huruf Qalqalah (ب ج د ط ق) ketika bertanda Sukun wajib dipantulkan ringan. Huruf lain tidak boleh memantul!',
        rows: [
          [
            tile('4-2-1', 'يَقْطَعُ', 'yaq-tho\'u', 'Qalqalah Qof Sukun', 'al-lisan', 'Pangkal lidah memantul', 'Pantulkan ringan Qof Sukun di tenggorokan/pangkal lidah: yaq(e)-tho\'u tanpa menjadi huruf Fathah.', 'Jangan dibaca "yaqotho\'u" dengan vokal penuh.', 'Qalqalah Sughra (قْ)'),
            tile('4-2-2', 'يَدْخُلُ', 'yad-khulu', 'Qalqalah Dal Sukun', 'al-lisan', 'Ujung lidah memantul', 'Tempelkan ujung lidah lalu pantulkan singkat "yad-khulu".', 'Jangan dilemahkan tanpa pantulan.', 'Qalqalah Sughra (دْ)'),
            tile('4-2-3', 'يَجْعَلُ', 'yaj-\'alu', 'Qalqalah Jim Sukun', 'al-lisan', 'Tengah lidah memantul', 'Pantulkan Jim Sukun mantap lalu segera masuk ke \'Ain.', 'Jangan memutus jeda terlalu lama.', 'Qalqalah Sughra (جْ)'),
          ],
          [
            tile('4-2-4', 'أَنْعَمْتَ', 'an-\'amta', 'Sukun Non-Qalqalah (Tawassuth)', 'al-lisan', 'Ujung lidah & bibir (tanpa pantulan)', 'Nun Sukun dan Mim Sukun TIDAK boleh dipantulkan! Tahan aliran suara secara alami.', 'Kesalahan umum: memantulkan menjadi "ane-\'ame-ta".', 'Sukun Izhar (Tanpa pantul)'),
            tile('4-2-5', 'يَسْتَمِعُ', 'yastami\'u', 'Sin Sukun (Hams & Rakhawah)', 'al-lisan', 'Aliran desis lembut', 'Alirkan desis Sin Sukun dengan halus tanpa pantulan.', 'Jangan menyentak Sin Sukun.', 'Sukun Rakhawah'),
            tile('4-2-6', 'خَوْفٌ', 'khoufun', 'Huruf Lin (Waw Sukun)', 'asy-syafatan', 'Lunak & mengalir di bibir', 'Fathah bertemu Waw Sukun dibaca lembut "khou-fun" tanpa patah.', 'Jangan dibaca kaku "khaw-fun".', 'Huruf Lin (وْ)'),
          ],
          [
            tile('4-2-7', 'بَيْتٌ', 'baitun', 'Huruf Lin (Ya Sukun)', 'al-lisan', 'Tengah lidah lunak', 'Fathah bertemu Ya Sukun dibaca lunak "bai-tun" mengalir.', 'Jangan disentak atau dipantulkan.', 'Huruf Lin (يْ)'),
            tile('4-2-8', 'يُبْصِرُ', 'yub-shiru', 'Qalqalah Ba Sukun', 'asy-syafatan', 'Kedua bibir memantul ringan', 'Rapatkan bibir pada Ba Sukun lalu pantulkan halus: yub-shiru.', 'Jangan menambah vokal penuh "yubashiru".', 'Qalqalah Sughra (بْ)'),
            tile('4-2-9', 'يَطْمَعُ', 'yath-ma\'u', 'Qalqalah Tho Sukun', 'al-lisan', 'Ujung lidah tebal memantul', 'Pantulkan Tho Sukun dengan tebal mantap: yath-ma\'u.', 'Jangan menipiskan Tho seperti Ta.', 'Qalqalah Sughra (طْ)'),
          ],
          [
            tile('4-2-10', 'يَقْرَأُ', 'yaq-ro-u', 'Qalqalah Qof Sukun', 'al-lisan', 'Pangkal lidah memantul tebal', 'Pantulkan Qof Sukun ringan lalu lanjut Ro tebal dan Hamzah.', 'Jaga jarak ketukan tetap mengalir.', 'Qalqalah Sughra (قْ)'),
            tile('4-2-11', 'أَجْرٌ', 'aj-run', 'Qalqalah Jim Sukun', 'al-lisan', 'Tengah lidah memantul', 'Pantulkan singkat Jim Sukun tanpa embusan angin berlebih: aj-run.', 'Jangan melemahkan Jim menjadi desis.', 'Qalqalah Sughra (جْ)'),
            tile('4-2-12', 'عَبْدٌ', '\'ab-dun', 'Qalqalah Ba Sukun', 'asy-syafatan', 'Bibir memantul ringan', '\'Ain bening diikuti pantulan ringan Ba Sukun: \'ab-dun.', 'Jangan memantulkan terlalu keras.', 'Qalqalah Sughra (بْ)'),
          ],
          [
            tile('4-2-13', 'يَعْلَمُ', 'ya\'-lamu', '\'Ain Sukun (Tanpa Pantul)', 'al-halq', 'Tengah tenggorokan mengalir', '\'Ain Sukun bukan Qalqalah; alirkan bersih di tengah tenggorokan tanpa memantul.', 'Hindari memantulkan menjadi "ya\'e-lamu".', 'Sukun Non-Qalqalah'),
            tile('4-2-14', 'يَغْفِرُ', 'yagh-firu', 'Ghoin Sukun (Rakhawah)', 'al-halq', 'Ujung tenggorokan mengalir', 'Alirkan suara Ghoin Sukun dengan halus, tidak boleh memantul.', 'Jangan dibaca seperti Qalqalah.', 'Sukun Non-Qalqalah'),
            tile('4-2-15', 'مِنْهُمْ', 'minhum', 'Nun & Mim Sukun Jelas', 'al-lisan', 'Ujung lidah & bibir jelas', 'Kedua sukun dibaca jelas tanpa dengung panjang dan tanpa pantulan.', 'Tahan rapat bibir sejenak di akhir tanpa memantul.', 'Izhar Halqi & Syafawi'),
          ],
          [
            tile('4-2-16', 'يَوْمٌ', 'yaumun', 'Huruf Lin (Waw Sukun)', 'asy-syafatan', 'Lunak mengalir ke bibir', 'Baca lunak "yau-mun" dengan bulatan bibir halus.', 'Jangan menyentak Waw Sukun.', 'Huruf Lin (وْ)'),
            tile('4-2-17', 'خَيْرٌ', 'khoirun', 'Huruf Lin (Ya Sukun)', 'al-halq', 'Tebal ke tengah lidah lunak', 'Kho tebal lalu Ya Sukun lunak: khoi-run.', 'Jaga Ro Dhammatain tetap jelas.', 'Huruf Lin (يْ)'),
            tile('4-2-18', 'يَدْعُو', 'yad-\'uu', 'Evaluasi akhir Jilid 4', 'al-lisan', 'Qalqalah Dal + Mad Waw', 'Pantulkan ringan Dal Sukun, lalu \'Ain Mad Waw 2 harakat. Siap Ujian Jilid 4!', 'Jangan memendekkan "\'uu" di akhir.', 'Evaluasi Jilid 4'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex4-1',
        type: 'makhraj-check',
        prompt: 'Manakah kelompok 5 huruf Qalqalah yang wajib memantul saat berharakat Sukun?',
        arabicDisplay: 'قْ  طْ  بْ  جْ  دْ',
        ttsText: 'يَقْطَعُ',
        options: [
          { id: 'a', label: 'Mim, Nun, Lam, Ro, \'Ain' },
          { id: 'b', label: 'Qof, Tho, Ba, Jim, Dal (Ba-Ju-Di-To-Qo)' },
          { id: 'c', label: 'Sin, Syin, Shod, Dhod, Fa' },
          { id: 'd', label: 'Alif, Waw, Ya, Ha, Hamzah' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Lima huruf Qalqalah disingkat "Ba-Ju-Di-To-Qo" (ب ج د ط ق).',
      },
      {
        id: 'ex4-2',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana bacaan kata bertanwin berikut?',
        arabicDisplay: 'غَفُورٌ',
        ttsText: 'غَفُورٌ',
        options: [
          { id: 'a', label: 'ghofuuron' },
          { id: 'b', label: 'ghofuurin' },
          { id: 'c', label: 'ghofuurun' },
          { id: 'd', label: 'ghofuron' },
        ],
        correctOptionId: 'c',
        correctionHint: 'Fa Mad Waw (fuu) diikuti Ro Dhammatain (run) dibaca gho-fuu-run.',
      },
      {
        id: 'ex4-3',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan bacaan berikut dan pilih kata yang sesuai:',
        ttsText: 'أَنْعَمْتَ',
        options: [
          { id: 'a', label: 'an-\'amta', arabic: 'أَنْعَمْتَ' },
          { id: 'b', label: 'yaq-tho\'u', arabic: 'يَقْطَعُ' },
          { id: 'c', label: 'yaj-\'alu', arabic: 'يَجْعَلُ' },
          { id: 'd', label: 'yad-khulu', arabic: 'يَدْخُلُ' },
        ],
        correctOptionId: 'a',
        correctionHint: 'أَنْعَمْتَ (an-\'amta) memiliki Nun Sukun dan Mim Sukun yang dibaca jelas tanpa pantulan.',
      },
      {
        id: 'ex4-4',
        type: 'arabic-to-latin',
        prompt: 'Manakah bacaan Huruf Lin yang tepat untuk kata berikut?',
        arabicDisplay: 'خَوْفٌ',
        ttsText: 'خَوْفٌ',
        options: [
          { id: 'a', label: 'khufun' },
          { id: 'b', label: 'khoufun' },
          { id: 'c', label: 'khoofun' },
          { id: 'd', label: 'khawafun' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Fathah bertemu Waw Sukun dibaca lunak "khou-fun" (Huruf Lin).',
      },
      {
        id: 'ex4-5',
        type: 'makhraj-check',
        prompt: 'Bolehkah huruf Mim Sukun pada kata أَنْعَمْتَ dipantulkan seperti Qalqalah?',
        arabicDisplay: 'أَنْعَمْتَ',
        ttsText: 'أَنْعَمْتَ',
        options: [
          { id: 'a', label: 'Boleh, semua huruf Sukun dipantulkan' },
          { id: 'b', label: 'Tidak boleh, Mim bukan huruf Qalqalah' },
          { id: 'c', label: 'Hanya dipantulkan jika di akhir ayat' },
          { id: 'd', label: 'Dibaca panjang 4 harakat' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Mim dan Nun Sukun tidak boleh memantul (tawallud). Hanya 5 huruf Qalqalah yang memantul.',
      },
    ],
  },

  // ==========================================
  // IQRO' JILID 5
  // ==========================================
  {
    level: 5,
    title: 'Jilid 5',
    subtitle: 'Alif Lam, Tasydid (ّ), Waqaf, & Mad Panjang',
    summary: 'Menguasai Alif Lam Qamariyah & Syamsiyah, tekanan huruf ganda (Tasydid), Ghunnah Musyaddadah, cara berhenti (Waqaf), serta Mad Wajib/Lazim.',
    examTimeLimitSeconds: 120,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'الْحَمْدُ  —  الشَّمْسُ',
        topicTitle: 'Alif Lam Qamariyah vs Alif Lam Syamsiyah',
        instruction: 'Pada Qamariyah, huruf Lam Sukun dibaca jelas ("Al-"). Pada Syamsiyah, Lam dilebur ke huruf bertasydid ("Asy-").',
        rows: [
          [
            tile('5-1-1', 'الْحَمْدُ', 'al-hamdu', 'Alif Lam Qamariyah', 'al-lisan', 'Ujung lidah pada Lam jelas', 'Bunyikan Lam Sukun jelas: Al-hamdu tanpa memantulkan Lam maupun Mim.', 'Jangan menyeret "Al" terlalu lama.', 'Idzhar Qamariyah'),
            tile('5-1-2', 'الشَّمْسُ', 'asy-syamsu', 'Alif Lam Syamsiyah', 'al-lisan', 'Lam lebur ke Syin bertasydid', 'Langsung masuk dari Alif ke Syin bertasydid: Asy-syamsu (Lam tidak dibaca).', 'Jangan membaca "Al-syamsu".', 'Idgham Syamsiyah'),
            tile('5-1-3', 'الرَّحْمٰنِ', 'ar-rohmaani', 'Syamsiyah + Fathah Berdiri', 'al-lisan', 'Ro bertasydid tebal', 'Masuk mantap ke Ro bertasydid tanpa getaran berlebih, lalu Maa 2 harakat.', 'Jangan membaca "Al-rohmaani".', 'Syamsiyah + Mad'),
          ],
          [
            tile('5-1-4', 'إِنَّ', 'inna', 'Ghunnah Musyaddadah (Nun Tasydid)', 'al-khaisyum', 'Dengung rongga hidung (2 harakat)', 'Tahan dengung Nun Tasydid di pangkal hidung selama 2 harakat penuh: in-na.', 'Jangan dibaca terburu-buru tanpa dengung.', 'Wajibul Ghunnah (2 harakat)'),
            tile('5-1-5', 'ثُمَّ', 'tsumma', 'Ghunnah Musyaddadah (Mim Tasydid)', 'al-khaisyum', 'Bibir rapat + dengung hidung', 'Rapatkan bibir pada Mim Tasydid dan alirkan dengung ke hidung 2 harakat.', 'Pastikan Tsa tetap lembut di ujung gigi.', 'Wajibul Ghunnah (2 harakat)'),
            tile('5-1-6', 'رَبَّنَا', 'robbanaa', 'Tasydid Non-Ghunnah', 'asy-syafatan', 'Tekanan ganda kedua bibir', 'Tekan mantap pada huruf Ba bertasydid tanpa dengung hidung: rob-ba-naa.', 'Hanya Nun & Mim tasydid yang didengungkan.', 'Tasydid biasa'),
          ],
          [
            tile('5-1-7', 'الْقَمَرُ', 'al-qomaru', 'Alif Lam Qamariyah', 'al-lisan', 'Lam Sukun jelas', 'Baca Lam Sukun tegas tanpa pantulan: al-qomaru.', 'Jangan meleburkan Lam ke Qof.', 'Idzhar Qamariyah'),
            tile('5-1-8', 'النَّاسُ', 'an-naasu', 'Alif Lam Syamsiyah + Ghunnah', 'al-khaisyum', 'Lam lebur + dengung Nun tasydid', 'Leburkan Lam ke Nun bertasydid, tahan dengung 2 harakat: an-naasu.', 'Jangan membaca "al-naasu".', 'Syamsiyah + Ghunnah'),
            tile('5-1-9', 'الْكِتَابُ', 'al-kitaabu', 'Alif Lam Qamariyah + Mad', 'al-lisan', 'Lam Sukun jelas & rongga mulut', 'Al-ki (1-1) — taa (2) — bu (1).', 'Pastikan Lam Sukun jelas tanpa memantul.', 'Idzhar Qamariyah'),
          ],
          [
            tile('5-1-10', 'الصَّلَاةُ', 'ash-sholaatu', 'Alif Lam Syamsiyah Shod', 'al-lisan', 'Lam lebur ke Shod tebal', 'Langsung tekan Shod bertasydid tebal: ash-sholaatu.', 'Jangan membaca "al-sholaatu".', 'Idgham Syamsiyah'),
            tile('5-1-11', 'الْأَرْضُ', 'al-ardhu', 'Alif Lam Qamariyah', 'al-lisan', 'Lam Sukun jelas ke Hamzah', 'Baca jelas: al-ardhu dengan Ro Sukun tebal dan Dhod tebal.', 'Jangan memantulkan Lam Sukun.', 'Idzhar Qamariyah'),
            tile('5-1-12', 'التَّوَّابُ', 'at-tawwaabu', 'Syamsiyah + Tasydid Waw', 'al-lisan', 'Dua tasydid berurutan', 'Tekan Ta bertasydid lalu tekan Waw bertasydid panjang 2 harakat.', 'Jaga tempo mantap tanpa tergesa.', 'Syamsiyah + Tasydid'),
          ],
          [
            tile('5-1-13', 'أُمَّةٌ', 'ummatun', 'Ghunnah Mim Tasydid', 'al-khaisyum', 'Bibir rapat + dengung 2 harakat', 'Tahan dengung Mim Tasydid 2 harakat di rongga hidung: um-matun.', 'Jangan melewati dengung Mim Tasydid.', 'Wajibul Ghunnah'),
            tile('5-1-14', 'جَنَّةٍ', 'jannatin', 'Ghunnah Nun Tasydid', 'al-khaisyum', 'Ujung lidah + dengung 2 harakat', 'Tahan dengung Nun Tasydid 2 harakat: jan-natin.', 'Pastikan akhiran Kasratain jernih.', 'Wajibul Ghunnah'),
            tile('5-1-15', 'حَقًّا', 'haqqon', 'Tasydid Qof (Tanpa Dengung)', 'al-lisan', 'Pangkal lidah ditekan ganda', 'Tekan kuat Qof bertasydid tebal tanpa dengung hidung: haq-qon.', 'Jangan membaca Qof tipis seperti Kaf.', 'Tasydid huruf tebal'),
          ],
          [
            tile('5-1-16', 'الْغَفُورُ', 'al-ghofuuru', 'Qamariyah + Mad Waw', 'al-lisan', 'Lam jelas & rongga mulut', 'Al (jelas) — gho (1) — fuu (2) — ru (1).', 'Jaga ketebalan Ghoin dan Ro.', 'Evaluasi Hal. 1 Jilid 5'),
            tile('5-1-17', 'السَّمِيعُ', 'as-samii\'u', 'Syamsiyah Sin + Mad Ya', 'al-lisan', 'Lam lebur ke Sin tasydid', 'Langsung masuk ke Sin bertasydid: as-samii\'u.', 'Jangan membaca "al-samii\'u".', 'Evaluasi Hal. 1 Jilid 5'),
            tile('5-1-18', 'اللَّهُ', 'alloohu', 'Lafzul Jalalah Tafkhim', 'al-lisan', 'Lam tasydid tebal', 'Lam pada Lafzul Jalalah dibaca tebal dan mantap: alloohu.', 'Jangan menipiskan Lam menjadi "allahu" datar.', 'Lafzul Jalalah'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'الْعَالَمِينَ  —  الضَّالِّينَ',
        topicTitle: 'Cara Waqaf (Berhenti) & Mad Lazim (6 Harakat)',
        instruction: 'Saat berhenti (Waqaf), huruf terakhir disukunkan. Tanda bendera (~) pada Mad Lazim dibaca panjang 6 harakat.',
        rows: [
          [
            tile('5-2-1', 'الْعَالَمِينَ', 'al-\'aalamiin (Waqaf)', 'Mad Aridh Lissukun', 'al-jauf', 'Rongga mulut', 'Jika berhenti di akhir ayat, Nun disukunkan dan Mad sebelum akhir dipanjangkan 2, 4, atau 6 harakat.', 'Konsisten memilih panjang 4 harakat untuk pemula.', 'Waqaf Mad Aridh'),
            tile('5-2-2', 'جَاءَ', 'jaaa-a', 'Mad Wajib Muttashil', 'al-jauf', 'Rongga mulut', 'Mad bertemu Hamzah dalam satu kata dibaca panjang 4–5 harakat.', 'Jangan dibaca pendek 2 harakat saja.', 'Mad Wajib (4-5 harakat)'),
            tile('5-2-3', 'الضَّالِّينَ', 'adh-dhooolliin', 'Mad Lazim Mutsaqqal Kalimi', 'al-jauf', 'Rongga mulut ke Lam tasydid', 'Tahan panjang "dhooo" tepat 6 harakat, lalu tekan mantap masuk ke Lam bertasydid "lliiin".', 'Jangan melupakan tekanan Tasydid setelah 6 harakat.', 'Mad Lazim (6 harakat)'),
          ],
          [
            tile('5-2-4', 'رَحْمَةً', 'rohmah (Waqaf Ta Marbuthah)', 'Waqaf Ta Marbuthah', 'al-halq', 'Berubah menjadi Ha Sukun', 'Ta Marbuthah (ة) ketika berhenti dibaca menjadi Ha Sukun lembut ("rohmah").', 'Jangan dibaca "rohmat" saat berhenti.', 'Kaidah Waqaf ة → هْ'),
            tile('5-2-5', 'عَلِيمًا', '\'aliimaa (Mad Iwadh)', 'Waqaf Fathatain (Mad Iwadh)', 'al-jauf', 'Rongga mulut', 'Fathatain di akhir kalimat saat berhenti diubah menjadi Fathah panjang 2 harakat ("\'aliimaa").', 'Jangan dibaca "\'aliiman" jika berhenti.', 'Mad Iwadh (2 harakat)'),
            tile('5-2-6', 'إِيَّاكَ نَعْبُدُ', 'iyyaaka na\'budu', 'Evaluasi Tasydid & \'Ain Sukun', 'al-lisan', 'Tasydid Ya & \'Ain Sukun', 'Tekan jelas Ya bertasydid, panjangkan "yaa" 2 harakat, jernihkan \'Ain Sukun.', 'Jangan memantulkan \'Ain Sukun.', 'Evaluasi Jilid 5'),
          ],
          [
            tile('5-2-7', 'وَإِيَّاكَ نَسْتَعِينُ', 'wa-iyyaaka nasta\'iin (Waqaf)', 'Mad Aridh Lissukun + Sin Sukun', 'al-jauf', 'Rongga mulut & desis halus', 'Tekan Ya tasydid, alirkan Sin Sukun tanpa pantul, dan panjangkan "\'iiin" 4 harakat saat Waqaf.', 'Jangan memantulkan Sin Sukun.', 'Evaluasi Jilid 5'),
            tile('5-2-8', 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', 'ihdinash-shiroothol-mustaqiim', 'Syamsiyah + Qamariyah + Mad Aridh', 'al-jauf', 'Rangkaian kaidah lengkap Jilid 5', 'Gabungkan Syamsiyah (nash-shi), Qamariyah (thol-mus), dan Waqaf Mad Aridh di akhir. Siap Ujian Jilid 5!', 'Jaga Shod, Ro, Tho tetap tebal dan Sin tetap tipis.', 'Evaluasi Akhir Jilid 5'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex5-1',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana bacaan Alif Lam Syamsiyah berikut?',
        arabicDisplay: 'الشَّمْسُ',
        ttsText: 'الشَّمْسُ',
        options: [
          { id: 'a', label: 'al - syamsu' },
          { id: 'b', label: 'asy - syamsu' },
          { id: 'c', label: 'as - samsu' },
          { id: 'd', label: 'al - samsu' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Pada Alif Lam Syamsiyah, huruf Lam dilebur langsung ke Syin bertasydid: asy-syamsu.',
      },
      {
        id: 'ex5-2',
        type: 'makhraj-check',
        prompt: 'Huruf bertasydid manakah yang wajib ditahan dengungnya (Ghunnah) 2 harakat di rongga hidung?',
        arabicDisplay: 'إِنَّ  /  ثُمَّ',
        ttsText: 'إِنَّ',
        options: [
          { id: 'a', label: 'Nun Tasydid (نّ) dan Mim Tasydid (مّ)' },
          { id: 'b', label: 'Ba Tasydid (بّ) dan Lam Tasydid (لّ)' },
          { id: 'c', label: 'Ro Tasydid (رّ) dan Dal Tasydid (دّ)' },
          { id: 'd', label: 'Semua huruf bertasydid' },
        ],
        correctOptionId: 'a',
        correctionHint: 'Wajibul Ghunnah (dengung 2 harakat di Al-Khaisyum) khusus untuk Nun Tasydid dan Mim Tasydid.',
      },
      {
        id: 'ex5-3',
        type: 'makhraj-check',
        prompt: 'Bagaimana cara membaca Ta Marbuthah pada kata رَحْمَةً jika kita berhenti (Waqaf)?',
        arabicDisplay: 'رَحْمَةً',
        ttsText: 'رَحْمَةً',
        options: [
          { id: 'a', label: 'rohmatan' },
          { id: 'b', label: 'rohmat' },
          { id: 'c', label: 'rohmah (berubah menjadi Ha Sukun)' },
          { id: 'd', label: 'rohmaa' },
        ],
        correctOptionId: 'c',
        correctionHint: 'Saat Waqaf (berhenti), Ta Marbuthah (ة) berubah bunyinya menjadi Ha Sukun: rohmah.',
      },
      {
        id: 'ex5-4',
        type: 'makhraj-check',
        prompt: 'Berapa harakat panjang Mad Lazim pada kata الضَّالِّينَ sebelum masuk ke Lam bertasydid?',
        arabicDisplay: 'الضَّالِّينَ',
        ttsText: 'الضَّالِّينَ',
        options: [
          { id: 'a', label: '2 harakat' },
          { id: 'b', label: '3 harakat' },
          { id: 'c', label: '6 harakat' },
          { id: 'd', label: '1 harakat' },
        ],
        correctOptionId: 'c',
        correctionHint: 'Mad bertemu Tasydid dalam satu kata (Mad Lazim Mutsaqqal Kalimi) wajib dibaca 6 harakat.',
      },
      {
        id: 'ex5-5',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan pelafalan berikut dan pilih ayat yang tepat:',
        ttsText: 'الْحَمْدُ',
        options: [
          { id: 'a', label: 'al-hamdu', arabic: 'الْحَمْدُ' },
          { id: 'b', label: 'asy-syamsu', arabic: 'الشَّمْسُ' },
          { id: 'c', label: 'ar-rohmaani', arabic: 'الرَّحْمٰنِ' },
          { id: 'd', label: 'robbanaa', arabic: 'رَبَّنَا' },
        ],
        correctOptionId: 'a',
        correctionHint: 'الْحَمْدُ menggunakan Alif Lam Qamariyah sehingga Lam Sukun dibaca jelas: al-hamdu.',
      },
    ],
  },

  // ==========================================
  // IQRO' JILID 6
  // ==========================================
  {
    level: 6,
    title: 'Jilid 6',
    subtitle: 'Tajwid Lengkap: Idgham, Iqlab, Ikhfa, & Fawatihus Suwar',
    summary: 'Tahap akhir persiapan membaca Al-Qur\'an secara mandiri: hukum Nun Sukun/Tanwin, hukum Mim Sukun, Fawatihus Suwar, dan ayat pendek Al-Qur\'an.',
    examTimeLimitSeconds: 150,
    pages: [
      {
        pageNumber: 1,
        topicArabic: 'مِنْ يَعْمَلْ  —  مِنْ رَبِّهِمْ  —  مِنْ بَعْدِ',
        topicTitle: 'Idgham Bighunnah, Bilaghunnah, dan Iqlab',
        instruction: 'Perhatikan pertemuan Nun Sukun atau Tanwin dengan huruf setelahnya untuk menentukan dengung dan peleburannya.',
        rows: [
          [
            tile('6-1-1', 'مَنْ يَعْمَلْ', 'may-ya\'mal', 'Idgham Bighunnah (ي ن م و)', 'al-khaisyum', 'Lebur + dengung hidung 2 harakat', 'Leburkan Nun Sukun ke Ya sambil mendengung lembut di hidung 2 harakat.', 'Jangan dibaca jelas "man ya\'mal".', 'Idgham Bighunnah'),
            tile('6-1-2', 'مِنْ رَبِّهِمْ', 'mir-robbihim', 'Idgham Bilaghunnah (ل ر)', 'al-lisan', 'Lebur penuh tanpa dengung', 'Masukkan langsung Nun ke Ro bertasydid tanpa dengung hidung: mir-robbihim.', 'Jangan ditahan dengungnya.', 'Idgham Bilaghunnah'),
            tile('6-1-3', 'مِنْ بَعْدِ', 'mim-ba\'di', 'Iqlab (نْ / تنوين + ب)', 'al-khaisyum', 'Bibir lembut + dengung hidung', 'Ubah bunyi Nun menjadi Mim lembut dengan dengung 2 harakat sebelum mengucapkan Ba.', 'Rapatkan bibir dengan ringan tanpa ditekan kuat.', 'Hukum Iqlab'),
          ],
          [
            tile('6-1-4', 'مِنْ قَبْلُ', 'ming-qoblu', 'Ikhfa Haqiqi (Samar Tebal)', 'al-khaisyum', 'Samar pangkal lidah + dengung', 'Samarkan bunyi Nun Sukun menuju makhraj Qof sambil mendengung tebal 2 harakat.', 'Arahkan posisi lidah bersiap ke huruf Qof.', 'Ikhfa Haqiqi Tafkhim'),
            tile('6-1-5', 'مِنْ شَرِّ', 'min-syarri', 'Ikhfa Haqiqi (Samar Tipis)', 'al-khaisyum', 'Samar tengah lidah + dengung', 'Samarkan Nun Sukun menuju Syin dengan dengung tipis 2 harakat.', 'Jangan membaca Nun dengan jelas ("min" terputus).', 'Ikhfa Haqiqi Tarqiq'),
            tile('6-1-6', 'تَرْمِيهِمْ بِحِجَارَةٍ', 'tarmiihim-bihijaarotin', 'Ikhfa Syafawi (مْ + ب)', 'al-khaisyum', 'Bibir lembut + dengung 2 harakat', 'Mim Sukun bertemu Ba dibaca samar mendengung 2 harakat di bibir dan hidung.', 'Jaga panjang "mii" dan "jaa" tetap 2 harakat.', 'Hukum Mim Sukun'),
          ],
          [
            tile('6-1-7', 'لَهُمْ مَغْفِرَةٌ', 'lahum-maghfirotun', 'Idgham Mimi (مْ + م)', 'al-khaisyum', 'Bibir rapat + dengung 2 harakat', 'Mim Sukun bertemu Mim dilebur menjadi satu dengan dengung 2 harakat: lahum-maghfirotun.', 'Jangan membaca terputus tanpa dengung.', 'Idgham Mitslain / Mimi'),
            tile('6-1-8', 'عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ', '\'alaihim ghoiril-maghdhuubi', 'Izhar Syafawi + Huruf Lin', 'al-lisan', 'Mim Sukun jelas tanpa dengung', 'Mim Sukun bertemu Ghoin dibaca jelas tanpa dengung (Izhar Syafawi), lalu Ghoin dan Dhod tebal.', 'Jangan menahan dengung pada "him".', 'Izhar Syafawi (مْ + غ)'),
          ],
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'الٓمٓ  —  قُلْ هُوَ اللَّهُ أَحَدٌ',
        topicTitle: 'Fawatihus Suwar & Evaluasi Akhir Khatam Jilid 6',
        instruction: 'Latih huruf pembuka surah (Muqaththa\'ah) dan bacaan lengkap Surah Al-Ikhlas dengan tajwid yang tertib.',
        rows: [
          [
            tile('6-2-1', 'الٓمٓ', 'alif laaaammmiiiim', 'Huruf Muqaththa\'ah (Alif Lam Mim)', 'al-jauf', 'Alif (tanpa mad), Lam (6), dengung (2), Mim (6)', 'Baca nama hurufnya: Alif, Laaam (6 harakat) lebur dengung ke Mim (2 harakat), Miiim (6 harakat).', 'Jangan dibaca "alama".', 'Mad Lazim Harfi (6 harakat)'),
            tile('6-2-6', 'يٰسٓ', 'yaa siiiin', 'Huruf Muqaththa\'ah (Ya Sin)', 'al-jauf', 'Ya (2 harakat), Sin (6 harakat)', 'Yaa dibaca 2 harakat (Mad Thabi\'i Harfi), diikuti Siiin panjang 6 harakat (Mad Lazim Harfi).', 'Jangan memanjangkan "Yaa" sampai 6 harakat.', 'Mad Harfi (2 + 6 harakat)'),
            tile('6-2-7', 'حٰمٓ', 'haa miiiim', 'Huruf Muqaththa\'ah (Ha Mim)', 'al-jauf', 'Ha (2 harakat), Mim (6 harakat)', 'Haa pedas dibaca 2 harakat, lalu Miiim ditahan 6 harakat di rongga mulut.', 'Jaga kemurnian makhraj Ha pedas.', 'Mad Harfi (2 + 6 harakat)'),
          ],
          [
            tile('6-2-8', 'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ', 'bismillaahir-rohmaanir-rohiim', 'Basmalah (Tarqiq Lafzul Jalalah)', 'al-lisan', 'Lam Jalalah tipis + Syamsiyah + Mad Aridh', 'Lam pada "Llaahi" dibaca tipis (tarqiq) karena didahului Kasrah pada Mim. Akhiri dengan Mad Aridh.', 'Jangan menebalkan "bismilloohi".', 'Basmalah & Tarqiq'),
            tile('6-2-2', 'قُلْ هُوَ اللَّهُ أَحَدٌ', 'qul huwalloohu ahad', 'Surah Al-Ikhlas Ayat 1', 'al-lisan', 'Lafzul Jalalah tebal & Qalqalah Kubra', 'Lam pada "Alloohu" dibaca tebal karena didahului Fathah. Saat Waqaf di "ahad", pantulkan Dal Sukun (Qalqalah Kubra).', 'Jangan memantulkan Lam Sukun pada "Qul".', 'Evaluasi Al-Qur\'an'),
            tile('6-2-3', 'اللَّهُ الصَّمَدُ', 'alloohush-shomad', 'Surah Al-Ikhlas Ayat 2', 'al-lisan', 'Syamsiyah Shod + Qalqalah Kubra', 'Sambungkan ke Shod bertasydid tebal, akhiri dengan pantulan Dal saat Waqaf.', 'Jaga ketebalan Shod (sho) dan ketipisan Mim-Dal.', 'Evaluasi Al-Qur\'an'),
          ],
          [
            tile('6-2-4', 'لَمْ يَلِدْ وَلَمْ يُولَدْ', 'lam yalid walam yuulad', 'Surah Al-Ikhlas Ayat 3', 'al-lisan', 'Izhar Syafawi & Qalqalah', 'Mim Sukun jelas tanpa dengung (Izhar Syafawi), pantulkan kedua Dal Sukun (Qalqalah).', 'Jangan memantulkan Mim Sukun pada "lam".', 'Evaluasi Al-Qur\'an'),
            tile('6-2-5', 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 'walam yakul-lahuu kufuwan ahad', 'Surah Al-Ikhlas Ayat 4', 'al-lisan', 'Idgham Bilaghunnah + Izhar Halqi', 'Nun Sukun bertemu Lam dilebur tanpa dengung (yakul-lahuu), Tanwin bertemu Hamzah dibaca jelas (kufuwan ahad).', 'Selesaikan ujian Jilid 6 untuk meraih predikat Khatam Tahsin Jilid 1–6!', 'Evaluasi Akhir Jilid 6'),
          ],
        ],
      },
    ],
    examQuestions: [
      {
        id: 'ex6-1',
        type: 'makhraj-check',
        prompt: 'Hukum tajwid apakah yang berlaku pada bacaan مِنْ بَعْدِ (Nun Sukun bertemu Ba)?',
        arabicDisplay: 'مِنْ بَعْدِ',
        ttsText: 'مِنْ بَعْدِ',
        options: [
          { id: 'a', label: 'Izhar Halqi (dibaca jelas)' },
          { id: 'b', label: 'Iqlab (diubah menjadi bunyi Mim mendengung)' },
          { id: 'c', label: 'Idgham Bilaghunnah (tanpa dengung)' },
          { id: 'd', label: 'Qalqalah Kubra' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Nun Sukun atau Tanwin bertemu huruf Ba (ب) hukumnya Iqlab: dibaca seperti Mim lembut disertai dengung 2 harakat.',
      },
      {
        id: 'ex6-2',
        type: 'arabic-to-latin',
        prompt: 'Bagaimana bacaan yang tepat sesuai hukum Idgham Bilaghunnah pada kalimat berikut?',
        arabicDisplay: 'مِنْ رَبِّهِمْ',
        ttsText: 'مِنْ رَبِّهِمْ',
        options: [
          { id: 'a', label: 'min robbihim (jelas)' },
          { id: 'b', label: 'mir-robbihim (lebur tanpa dengung)' },
          { id: 'c', label: 'ming-robbihim (dengung 2 harakat)' },
          { id: 'd', label: 'mim-robbihim' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Nun Sukun bertemu Ro (ر) atau Lam (ل) adalah Idgham Bilaghunnah: melebur penuh tanpa dengung (mir-robbihim).',
      },
      {
        id: 'ex6-3',
        type: 'makhraj-check',
        prompt: 'Bagaimana cara membaca huruf pembuka surah الٓمٓ dengan benar?',
        arabicDisplay: 'الٓمٓ',
        ttsText: 'الم',
        options: [
          { id: 'a', label: 'alama (dibaca seperti kata biasa)' },
          { id: 'b', label: 'alif laaaam-miiiim (Lam 6 harakat, dengung 2, Mim 6 harakat)' },
          { id: 'c', label: 'alif lam mim pendek 1 harakat semua' },
          { id: 'd', label: 'aa-laa-maa (2 harakat semua)' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Huruf Muqaththa\'ah dibaca nama hurufnya; huruf bertanda mad (~) seperti Lam dan Mim dipanjangkan 6 harakat.',
      },
      {
        id: 'ex6-4',
        type: 'makhraj-check',
        prompt: 'Hukum bacaan apakah pada pertemuan Nun Sukun dengan Ya (مَنْ يَعْمَلْ)?',
        arabicDisplay: 'مَنْ يَعْمَلْ',
        ttsText: 'مَنْ يَعْمَلْ',
        options: [
          { id: 'a', label: 'Idgham Bighunnah (lebur disertai dengung 2 harakat)' },
          { id: 'b', label: 'Izhar Halqi (dibaca jelas tanpa dengung)' },
          { id: 'c', label: 'Iqlab' },
          { id: 'd', label: 'Mad Iwadh' },
        ],
        correctOptionId: 'a',
        correctionHint: 'Huruf Idgham Bighunnah adalah ي ن م و (Yanmu); Nun dilebur ke Ya disertai dengung 2 harakat.',
      },
      {
        id: 'ex6-5',
        type: 'audio-to-arabic',
        prompt: 'Dengarkan bacaan ayat berikut dan pilih tulisan Al-Qur\'an yang sesuai:',
        ttsText: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
        options: [
          { id: 'a', label: 'Alloohush-shomad', arabic: 'اللَّهُ الصَّمَدُ' },
          { id: 'b', label: 'Qul huwalloohu ahad', arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ' },
          { id: 'c', label: 'Lam yalid walam yuulad', arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ' },
          { id: 'd', label: 'Walam yakul-lahuu kufuwan ahad', arabic: 'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ' },
        ],
        correctOptionId: 'b',
        correctionHint: 'Ayat pertama Surah Al-Ikhlas adalah قُلْ هُوَ اللَّهُ أَحَدٌ (Qul huwalloohu ahad).',
      },
    ],
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_page',
    title: 'Langkah Pertama',
    description: 'Menyelesaikan halaman pertama di kurikulum Tahsin Jilid 1–6.',
    category: 'Pembelajaran',
    targetValue: 1,
    unit: 'halaman',
  },
  {
    id: 'audio_explorer',
    title: 'Pendengar Tekun',
    description: 'Memutar 10 panduan audio pengucapan huruf Hijaiyah.',
    category: 'Pembelajaran',
    targetValue: 10,
    unit: 'audio',
  },
  {
    id: 'iqro_1_master',
    title: 'Lulus Jilid 1',
    description: 'Lulus ujian berbatas waktu Jilid 1 dan menuntaskan huruf Fathah.',
    category: 'Ujian',
    targetValue: 1,
    unit: 'ujian',
  },
  {
    id: 'iqro_2_master',
    title: 'Lulus Jilid 2',
    description: 'Menguasai huruf bersambung dan Mad Thabi\'i Alif.',
    category: 'Ujian',
    targetValue: 2,
    unit: 'level',
  },
  {
    id: 'iqro_3_master',
    title: 'Lulus Jilid 3',
    description: 'Menguasai harakat Kasrah, Dhammah, dan Mad Ya/Waw.',
    category: 'Ujian',
    targetValue: 3,
    unit: 'level',
  },
  {
    id: 'iqro_4_master',
    title: 'Lulus Jilid 4',
    description: 'Menguasai Tanwin, Sukun, dan pantulan Qalqalah.',
    category: 'Ujian',
    targetValue: 4,
    unit: 'level',
  },
  {
    id: 'iqro_5_master',
    title: 'Lulus Jilid 5',
    description: 'Menguasai Alif Lam, Tasydid, Ghunnah, dan Waqaf.',
    category: 'Ujian',
    targetValue: 5,
    unit: 'level',
  },
  {
    id: 'iqro_6_khatam',
    title: 'Khatam Jilid 1–6',
    description: 'Menyelesaikan seluruh 6 jilid Tahsin dan siap membaca Al-Qur\'an.',
    category: 'Ujian',
    targetValue: 6,
    unit: 'level',
  },
  {
    id: 'perfect_exam',
    title: 'Tanpa Kesalahan',
    description: 'Lulus ujian jilid dengan 0 jawaban salah dari awal hingga akhir.',
    category: 'Ujian',
    targetValue: 1,
    unit: 'ujian sempurna',
  },
  {
    id: 'streak_3_days',
    title: 'Istiqomah 3 Hari',
    description: 'Belajar Iqra mandiri secara berturut-turut selama 3 hari.',
    category: 'Konsistensi',
    targetValue: 3,
    unit: 'hari',
  },
  {
    id: 'daily_goal_met',
    title: 'Target Harian Tercapai',
    description: 'Memenuhi target halaman harian yang ditetapkan di profil.',
    category: 'Konsistensi',
    targetValue: 1,
    unit: 'target',
  },
];

export function getLevelByNumber(levelNumber: number): IqroLevel {
  return IQRO_LEVELS.find((l) => l.level === levelNumber) ?? IQRO_LEVELS[0];
}

export function getTotalCurriculumPages(): number {
  return IQRO_LEVELS.reduce((sum, lvl) => sum + lvl.pages.length, 0);
}
