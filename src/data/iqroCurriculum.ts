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
            tile('1-1-9', 'اَ بَ بَ', 'a - ba - ba', 'Alif + Ba + Ba', 'asy-syafatan', 'Tenggorokan ke bibir berulang', 'Tegas 1 ketuk setiap huruf: a - ba - ba.', 'Pastikan huruf akhir tetap pendek.', 'Evaluasi Hal. 1'),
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
            tile('1-2-9', 'تَ جَ ثَ', 'ta - ja - tsa', 'Ta + Jim + Tsa', 'al-lisan', 'Lidah depan-tengah-depan', 'Lancar tanpa mengeja: ta - ja - tsa.', 'Jaga setiap huruf tepat 1 ketukan.', 'Evaluasi Hal. 2'),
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
            tile('1-3-9', 'حَ دَ ذَ', 'ha - da - dza', 'Ha + Dal + Dzal', 'al-lisan', 'Tenggorokan ke ujung lidah', 'Latih kontras langsung Dal tanpa titik dan Dzal bertitik.', 'Tetap 1 ketukan pendek per huruf.', 'Evaluasi Hal. 3'),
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
            tile('1-4-9', 'رَ سَ زَ', 'ro - sa - za', 'Ro + Sin + Zai', 'al-lisan', 'Ujung lidah', 'Baca cepat 1 ketuk tiap huruf: ro - sa - za.', 'Jaga kejernihan desis Sa dan Za.', 'Evaluasi Hal. 4'),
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
            tile('1-5-9', 'عَ ضَ طَ', '\'a - dho - tho', '\'Ain + Dhod + Tho', 'al-halq', 'Tenggorokan ke lidah tebal', 'Awali dengan \'Ain bening lalu dua huruf tebal berurutan.', 'Jangan menukar \'Ain dengan Alif.', 'Evaluasi Hal. 5'),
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
            tile('1-6-9', 'ذَ هَ بَ', 'dza - ha - ba', 'Dzal + Ha + Ba', 'al-halq', 'Ujung gigi, pangkal tenggorokan, bibir', 'Dzal lembut, Ha lega dari dada, Ba mantap.', 'Bedakan Ha lega (هَ) dengan Ha pedas (حَ).', 'Evaluasi akhir Jilid 1'),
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
            tile('3-3-6', 'تُوبُوا', 'tuubuu', 'Dua Mad Waw berturut-turut', 'al-jauf', 'Rongga mulut', 'Alif setelah Waw Jama\' tidak dibaca (tanda bundar). Baca tuu (2) - buu (2).', 'Abaikan Alif fariqoh di ujung kata.', 'Evaluasi Jilid 3'),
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
            tile('4-1-6', 'سَلَامٍ', 'salaamin', 'Mad Alif + Kasratain', 'al-jauf', 'Lidah & rongga mulut', 'Sa (1) - laa (2) - min (1).', 'Jangan menggeser makhraj Sin.', 'Evaluasi Tanwin'),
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
            tile('4-2-6', 'خَوْفٌ  /  بَيْتٌ', 'khoufun / baitun', 'Huruf Lin (Waw/Ya Sukun setelah Fathah)', 'asy-syafatan', 'Lunak & mengalir', 'Fathah bertemu Waw Sukun dibaca lembut "au/ou", bertemu Ya Sukun dibaca "ai".', 'Jangan dibaca kaku atau terputus.', 'Huruf Lin'),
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
            tile('5-2-6', 'إِيَّاكَ نَعْبُدُ', 'iyyaaka na\'budu', 'Evaluasi Jilid 5', 'al-lisan', 'Tasydid Ya & \'Ain Sukun', 'Tekan jelas Ya bertasydid, panjangkan "yaa" 2 harakat, jernihkan \'Ain Sukun.', 'Jangan memantulkan \'Ain Sukun.', 'Evaluasi Jilid 5'),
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
        ],
      },
      {
        pageNumber: 2,
        topicArabic: 'الٓمٓ  —  قُلْ هُوَ اللَّهُ أَحَدٌ',
        topicTitle: 'Fawatihus Suwar & Evaluasi Akhir Khatam Jilid 6',
        instruction: 'Latih huruf pembuka surah (Muqaththa\'ah) dan bacaan lengkap Surah Al-Ikhlas dengan tajwid yang tertib.',
        rows: [
          [
            tile('6-2-1', 'الٓمٓ', 'alif laaaammmiiiim', 'Huruf Muqaththa\'ah (Fawatihus Suwar)', 'al-jauf', 'Alif (tanpa mad), Lam (6), dengung (2), Mim (6)', 'Baca nama hurufnya: Alif, Laaam (6 harakat) lebur dengung ke Mim (2 harakat), Miiim (6 harakat).', 'Jangan dibaca "alama".', 'Mad Lazim Harfi (6 harakat)'),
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
