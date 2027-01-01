// 全场景背景音乐引擎（支持 Google Lyria 4 等真实 MP3/OGG 录音配乐 + 零底噪 Web Audio 兜底合成）
var BGM_STORAGE_KEY = "bgm-v1";
var BGM_AUDIO_FILES = /*BGM_AUDIO_FILES*/ {} /*BGM_AUDIO_FILES_END*/;

var BGM_TRACK_ORDER = [
  "menu",
  "street",
  "mountain",
  "rural",
  "ancient",
  "mall",
  "prep",
  "open",
  "peak",
  "night",
];

// 每条曲目采用 8 小节（每小节 8 个八分音符步长，共 64 步），带 A/B 乐句与二遍微变奏，兼顾耐听与风格辨识度
var BGM_TRACKS = {
  menu: {
    id: "menu",
    name: "主菜单",
    style: "温暖钢琴 · 木吉他 · 轻爵士",
    bpm: 84,
    swing: 0.14,
    reverb: 0.42,
    gain: 0.92,
    leadVoice: "piano",
    chordVoice: "piano",
    arpVoice: "guitar",
    percStyle: "jazzBrush",
    // F Major 轻爵士：Fmaj7 -> Dm9 -> Gm7 -> C13 -> Am7 -> D7b9 -> Gm9 -> C9sus4
    bars: [
      { bass: 41, chord: [53, 57, 60, 64], mel: [[0, 69, 2.5, 0.72], [3, 67, 1.5, 0.62], [5, 65, 2.5, 0.68]], arp: [[0, 53], [2, 57], [4, 60], [6, 64]] },
      { bass: 50, chord: [53, 57, 60, 64], mel: [[0, 64, 3, 0.68], [4, 65, 1.5, 0.62], [6, 69, 1.8, 0.7]], arp: [[0, 50], [2, 57], [4, 60], [6, 64]] },
      { bass: 43, chord: [53, 58, 62, 65], mel: [[0, 70, 2.5, 0.72], [3, 69, 1.5, 0.64], [5, 67, 2.5, 0.66]], arp: [[0, 55], [2, 58], [4, 62], [6, 65]] },
      { bass: 48, chord: [52, 58, 62, 69], mel: [[0, 67, 2, 0.66], [3, 64, 2, 0.6], [6, 65, 1.8, 0.65]], arp: [[0, 52], [2, 58], [4, 62], [6, 67]] },
      { bass: 45, chord: [55, 60, 64, 67], mel: [[0, 72, 2.5, 0.74], [3, 69, 1.5, 0.65], [5, 67, 2.5, 0.66]], arp: [[0, 55], [2, 60], [4, 64], [6, 67]] },
      { bass: 50, chord: [54, 57, 60, 65], mel: [[0, 69, 3, 0.7], [4, 67, 1.5, 0.62], [6, 65, 1.8, 0.64]], arp: [[0, 50], [2, 57], [4, 60], [6, 64]] },
      { bass: 43, chord: [53, 58, 62, 69], mel: [[0, 67, 2, 0.68], [2, 69, 1.5, 0.66], [4, 70, 2, 0.72], [6, 69, 1.5, 0.62]], arp: [[0, 55], [2, 58], [4, 62], [6, 65]] },
      { bass: 48, chord: [53, 58, 62, 67], mel: [[0, 67, 3.5, 0.66], [5, 64, 2.5, 0.58]], arp: [[0, 52], [2, 58], [4, 60], [6, 64]] },
    ],
  },

  street: {
    id: "street",
    name: "街区选址",
    style: "轻快 · 悠闲 · 探索感",
    bpm: 98,
    swing: 0.06,
    reverb: 0.34,
    gain: 0.88,
    leadVoice: "piano",
    chordVoice: "guitar",
    arpVoice: "wood",
    percStyle: "stroll",
    // C Major 轻快漫步：Cmaj7 -> G/B -> Am7 -> Em7 -> Fmaj7 -> C/E -> Dm7 -> G6
    bars: [
      { bass: 48, chord: [55, 60, 64, 67], mel: [[0, 72, 1.5, 0.7], [2, 74, 1.5, 0.68], [4, 76, 2, 0.74], [6, 72, 1.5, 0.64]], arp: [[1, 64], [3, 67], [5, 72], [7, 67]] },
      { bass: 47, chord: [55, 59, 62, 67], mel: [[0, 74, 2.5, 0.7], [4, 71, 1.5, 0.62], [6, 67, 1.5, 0.6]], arp: [[1, 62], [3, 67], [5, 71], [7, 67]] },
      { bass: 45, chord: [52, 57, 60, 64], mel: [[0, 69, 1.5, 0.68], [2, 72, 1.5, 0.7], [4, 74, 2, 0.72], [6, 72, 1.5, 0.64]], arp: [[1, 60], [3, 64], [5, 69], [7, 64]] },
      { bass: 40, chord: [52, 55, 59, 64], mel: [[0, 71, 3, 0.66], [4, 67, 1.5, 0.6], [6, 69, 1.5, 0.62]], arp: [[1, 59], [3, 64], [5, 67], [7, 64]] },
      { bass: 41, chord: [53, 57, 60, 64], mel: [[0, 69, 2, 0.7], [2, 72, 1.5, 0.68], [4, 76, 2, 0.74], [6, 74, 1.5, 0.66]], arp: [[1, 60], [3, 65], [5, 69], [7, 65]] },
      { bass: 40, chord: [52, 55, 60, 64], mel: [[0, 72, 2.5, 0.7], [4, 67, 1.5, 0.62], [6, 64, 1.5, 0.58]], arp: [[1, 60], [3, 64], [5, 67], [7, 64]] },
      { bass: 50, chord: [53, 57, 60, 65], mel: [[0, 65, 1.5, 0.66], [2, 69, 1.5, 0.68], [4, 72, 2, 0.7], [6, 69, 1.5, 0.62]], arp: [[1, 60], [3, 65], [5, 69], [7, 65]] },
      { bass: 43, chord: [55, 59, 62, 64], mel: [[0, 71, 2, 0.68], [3, 67, 1.5, 0.62], [5, 69, 2.5, 0.64]], arp: [[1, 62], [3, 64], [5, 67], [7, 62]] },
    ],
  },

  mountain: {
    id: "mountain",
    name: "云岚山",
    style: "自然 · 空灵 · 山野民谣",
    bpm: 74,
    swing: 0,
    reverb: 0.62,
    gain: 0.88,
    leadVoice: "flute",
    chordVoice: "pad",
    arpVoice: "guitar",
    percStyle: "none",
    // G Major 山野民谣：Gadd9 -> Bm7 -> Cadd9 -> D6sus4 -> Em7 -> Bm7 -> Cadd9 -> Gadd9
    bars: [
      { bass: 43, chord: [55, 59, 62, 66], mel: [[0, 74, 3.5, 0.68], [4, 76, 2, 0.64], [6, 79, 2, 0.7]], arp: [[0, 55], [1, 59], [2, 62], [4, 66], [5, 62], [6, 59]] },
      { bass: 47, chord: [54, 59, 62, 66], mel: [[0, 78, 4, 0.66], [5, 74, 2.5, 0.6]], arp: [[0, 54], [1, 59], [2, 62], [4, 66], [5, 62], [6, 59]] },
      { bass: 48, chord: [55, 60, 62, 64], mel: [[0, 76, 3, 0.7], [4, 74, 1.5, 0.62], [6, 71, 2, 0.64]], arp: [[0, 55], [1, 60], [2, 64], [4, 67], [5, 64], [6, 60]] },
      { bass: 50, chord: [55, 57, 62, 66], mel: [[0, 74, 5.5, 0.65]], arp: [[0, 57], [1, 62], [2, 66], [4, 67], [5, 66], [6, 62]] },
      { bass: 40, chord: [55, 59, 62, 64], mel: [[0, 79, 3, 0.72], [4, 78, 2, 0.66], [6, 76, 2, 0.64]], arp: [[0, 52], [1, 59], [2, 64], [4, 67], [5, 64], [6, 59]] },
      { bass: 47, chord: [54, 59, 62, 66], mel: [[0, 74, 3.5, 0.68], [4, 71, 3, 0.62]], arp: [[0, 54], [1, 59], [2, 62], [4, 66], [5, 62], [6, 59]] },
      { bass: 48, chord: [55, 60, 64, 67], mel: [[0, 72, 2.5, 0.66], [3, 74, 2, 0.68], [6, 76, 2, 0.64]], arp: [[0, 55], [1, 60], [2, 64], [4, 67], [5, 64], [6, 60]] },
      { bass: 43, chord: [55, 59, 62, 69], mel: [[0, 74, 6, 0.64]], arp: [[0, 55], [1, 59], [2, 62], [4, 69], [5, 62], [6, 59]] },
    ],
  },

  rural: {
    id: "rural",
    name: "稻香镇",
    style: "乡村田园 · 木质乐器",
    bpm: 92,
    swing: 0.05,
    reverb: 0.36,
    gain: 0.9,
    leadVoice: "wood",
    chordVoice: "guitar",
    arpVoice: "wood",
    percStyle: "wood",
    // D Major 田园木质乐器：D -> A/C# -> Bm7 -> F#m7 -> G -> D/F# -> Em7 -> A6
    bars: [
      { bass: 50, chord: [54, 57, 62], mel: [[0, 74, 1.5, 0.74], [2, 78, 1.5, 0.72], [4, 81, 2, 0.76], [6, 78, 1.5, 0.68]], arp: [[1, 62], [3, 66], [5, 69], [7, 66]] },
      { bass: 49, chord: [52, 57, 61], mel: [[0, 76, 2.5, 0.72], [3, 74, 1.5, 0.66], [5, 73, 2.5, 0.66]], arp: [[1, 61], [3, 64], [5, 69], [7, 64]] },
      { bass: 47, chord: [54, 59, 62], mel: [[0, 71, 1.5, 0.7], [2, 74, 1.5, 0.72], [4, 78, 2, 0.74], [6, 74, 1.5, 0.66]], arp: [[1, 59], [3, 62], [5, 66], [7, 62]] },
      { bass: 42, chord: [54, 57, 61], mel: [[0, 73, 3, 0.68], [4, 69, 1.5, 0.62], [6, 71, 1.5, 0.64]], arp: [[1, 57], [3, 61], [5, 66], [7, 61]] },
      { bass: 43, chord: [55, 59, 62], mel: [[0, 71, 1.5, 0.72], [2, 74, 1.5, 0.74], [4, 79, 2, 0.76], [6, 78, 1.5, 0.7]], arp: [[1, 59], [3, 62], [5, 67], [7, 62]] },
      { bass: 42, chord: [54, 57, 62], mel: [[0, 74, 2.5, 0.72], [4, 73, 1.5, 0.66], [6, 71, 1.5, 0.64]], arp: [[1, 62], [3, 66], [5, 69], [7, 66]] },
      { bass: 40, chord: [52, 55, 59], mel: [[0, 71, 2, 0.7], [2, 74, 1.5, 0.72], [4, 76, 2, 0.74], [6, 74, 1.5, 0.66]], arp: [[1, 59], [3, 64], [5, 67], [7, 64]] },
      { bass: 45, chord: [52, 57, 61, 66], mel: [[0, 73, 2, 0.7], [3, 69, 1.5, 0.64], [5, 74, 2.5, 0.7]], arp: [[1, 61], [3, 64], [5, 66], [7, 64]] },
    ],
  },

  ancient: {
    id: "ancient",
    name: "宁安古城",
    style: "轻国风 · 竹笛 · 古筝",
    bpm: 78,
    swing: 0,
    reverb: 0.58,
    gain: 0.9,
    leadVoice: "flute",
    chordVoice: "pad",
    arpVoice: "guzheng",
    percStyle: "ancient",
    // D 宫五声音阶（D E F# A B）：优雅竹笛主旋律 + 古筝流水轮拨
    bars: [
      { bass: 50, chord: [57, 62, 66], mel: [[0, 74, 2.5, 0.7], [3, 76, 1.5, 0.68], [5, 78, 2.5, 0.72]], arp: [[0, 62], [1, 66], [2, 69], [3, 74], [5, 69], [6, 66], [7, 62]] },
      { bass: 47, chord: [54, 59, 62], mel: [[0, 81, 3, 0.74], [4, 78, 2, 0.68], [6, 76, 2, 0.66]], arp: [[0, 59], [1, 62], [2, 66], [3, 71], [5, 66], [6, 62], [7, 59]] },
      { bass: 43, chord: [55, 59, 62], mel: [[0, 74, 2, 0.68], [2, 71, 2, 0.66], [4, 74, 3.5, 0.7]], arp: [[0, 59], [1, 62], [2, 69], [4, 71], [5, 69], [6, 62]] },
      { bass: 45, chord: [57, 64, 69], mel: [[0, 76, 5, 0.68], [6, 74, 1.8, 0.62]], arp: [[0, 57], [1, 64], [2, 69], [3, 71], [5, 69], [6, 64]] },
      { bass: 47, chord: [54, 59, 66], mel: [[0, 78, 2.5, 0.72], [3, 81, 1.5, 0.74], [5, 83, 2.5, 0.76]], arp: [[0, 59], [1, 66], [2, 71], [3, 74], [5, 71], [6, 66], [7, 62]] },
      { bass: 42, chord: [54, 57, 64], mel: [[0, 81, 3, 0.72], [4, 78, 1.5, 0.68], [6, 76, 2, 0.66]], arp: [[0, 57], [1, 62], [2, 66], [3, 69], [5, 66], [6, 64]] },
      { bass: 43, chord: [55, 62, 66], mel: [[0, 74, 2, 0.7], [2, 76, 1.5, 0.68], [4, 78, 2, 0.72], [6, 76, 1.5, 0.64]], arp: [[0, 59], [1, 62], [2, 66], [3, 69], [5, 66], [6, 62]] },
      { bass: 50, chord: [57, 62, 69], mel: [[0, 74, 6, 0.68]], arp: [[0, 62], [1, 64], [2, 66], [3, 69], [4, 74], [6, 69]] },
    ],
  },

  mall: {
    id: "mall",
    name: "星港会展城",
    style: "都市轻爵士 · 舒适电子乐",
    bpm: 94,
    swing: 0.12,
    reverb: 0.44,
    gain: 0.88,
    leadVoice: "synth",
    chordVoice: "rhodes",
    arpVoice: "synth",
    percStyle: "lofi",
    // Eb Major 都市 Chillhop / Lounge Jazz：Ebmaj7 -> Cm9 -> Fm9 -> Bb13 -> Abmaj7 -> Gm7 -> Fm9 -> Bb9sus4
    bars: [
      { bass: 39, chord: [55, 58, 62, 65], mel: [[0, 74, 2, 0.66], [3, 70, 1.5, 0.6], [5, 72, 2.5, 0.64]], arp: [[2, 67], [6, 70]] },
      { bass: 48, chord: [55, 58, 62, 63], mel: [[0, 75, 2.5, 0.68], [4, 74, 1.5, 0.62], [6, 70, 1.8, 0.6]], arp: [[2, 67], [6, 74]] },
      { bass: 41, chord: [53, 56, 60, 67], mel: [[0, 72, 2, 0.66], [2, 74, 1.5, 0.64], [4, 75, 2.5, 0.7]], arp: [[2, 65], [6, 72]] },
      { bass: 46, chord: [53, 56, 60, 67], mel: [[0, 74, 2.5, 0.66], [4, 70, 2, 0.6], [6, 67, 1.5, 0.58]], arp: [[2, 68], [6, 70]] },
      { bass: 44, chord: [56, 60, 63, 67], mel: [[0, 79, 2.5, 0.7], [3, 75, 1.5, 0.64], [5, 74, 2.5, 0.66]], arp: [[2, 68], [6, 72]] },
      { bass: 43, chord: [55, 58, 62, 65], mel: [[0, 74, 2, 0.66], [3, 72, 2, 0.62], [6, 70, 1.8, 0.6]], arp: [[2, 65], [6, 70]] },
      { bass: 41, chord: [53, 56, 60, 67], mel: [[0, 72, 1.5, 0.64], [2, 75, 2, 0.68], [5, 74, 2.5, 0.66]], arp: [[2, 65], [6, 70]] },
      { bass: 46, chord: [56, 60, 63, 65], mel: [[0, 70, 4, 0.64], [5, 72, 2, 0.6]], arp: [[2, 65], [6, 68]] },
    ],
  },

  prep: {
    id: "prep",
    name: "店铺筹备",
    style: "轻快 · 有建设感",
    bpm: 106,
    swing: 0.04,
    reverb: 0.3,
    gain: 0.88,
    leadVoice: "piano",
    chordVoice: "guitar",
    arpVoice: "wood",
    percStyle: "prep",
    // G Major 轻快建设感：G -> D/F# -> Em7 -> Cadd9 -> G/B -> Am7 -> D7sus4 -> D
    bars: [
      { bass: 43, chord: [55, 59, 62], mel: [[0, 71, 1.5, 0.72], [2, 74, 1.5, 0.74], [4, 79, 2, 0.76], [6, 76, 1.5, 0.68]], arp: [[0, 62], [2, 67], [4, 71], [6, 67]] },
      { bass: 42, chord: [54, 57, 62], mel: [[0, 74, 2, 0.72], [2, 71, 1.5, 0.66], [4, 74, 2, 0.7], [6, 78, 1.5, 0.72]], arp: [[0, 62], [2, 66], [4, 69], [6, 66]] },
      { bass: 40, chord: [52, 55, 59], mel: [[0, 76, 2, 0.74], [2, 74, 1.5, 0.68], [4, 71, 2, 0.68], [6, 74, 1.5, 0.66]], arp: [[0, 59], [2, 64], [4, 67], [6, 64]] },
      { bass: 48, chord: [55, 60, 64], mel: [[0, 76, 1.5, 0.74], [2, 79, 1.5, 0.76], [4, 76, 2, 0.7], [6, 74, 1.5, 0.66]], arp: [[0, 60], [2, 64], [4, 67], [6, 64]] },
      { bass: 47, chord: [55, 59, 62], mel: [[0, 74, 2, 0.72], [3, 71, 1.5, 0.66], [5, 74, 2.5, 0.72]], arp: [[0, 59], [2, 62], [4, 67], [6, 62]] },
      { bass: 45, chord: [52, 57, 60], mel: [[0, 72, 1.5, 0.7], [2, 74, 1.5, 0.72], [4, 76, 2, 0.74], [6, 72, 1.5, 0.66]], arp: [[0, 60], [2, 64], [4, 69], [6, 64]] },
      { bass: 50, chord: [55, 57, 62], mel: [[0, 74, 2, 0.72], [2, 76, 1.5, 0.72], [4, 74, 2, 0.7], [6, 71, 1.5, 0.64]], arp: [[0, 62], [2, 67], [4, 69], [6, 67]] },
      { bass: 50, chord: [54, 57, 62], mel: [[0, 74, 3, 0.72], [4, 78, 1.5, 0.7], [6, 79, 1.5, 0.72]], arp: [[0, 62], [2, 66], [4, 69], [6, 74]] },
    ],
  },

  open: {
    id: "open",
    name: "正式营业",
    style: "温馨 · 耐听的咖啡馆音乐",
    bpm: 88,
    swing: 0.1,
    reverb: 0.4,
    gain: 0.88,
    leadVoice: "piano",
    chordVoice: "rhodes",
    arpVoice: "guitar",
    percStyle: "bossa",
    // Bb Major 咖啡馆轻波萨：Bbmaj7 -> Gm7 -> Cm9 -> F13 -> Ebmaj7 -> Dm7 -> Cm7 -> F9sus4
    bars: [
      { bass: 46, chord: [53, 58, 62, 65], mel: [[0, 74, 2.5, 0.68], [3, 72, 1.5, 0.62], [5, 70, 2.5, 0.66]], arp: [[0, 58], [3, 62], [6, 65]] },
      { bass: 43, chord: [53, 58, 62, 67], mel: [[0, 70, 3, 0.66], [4, 72, 1.5, 0.62], [6, 74, 1.8, 0.68]], arp: [[0, 58], [3, 62], [6, 67]] },
      { bass: 48, chord: [55, 58, 62, 63], mel: [[0, 75, 2.5, 0.7], [3, 74, 1.5, 0.64], [5, 72, 2.5, 0.66]], arp: [[0, 55], [3, 60], [6, 63]] },
      { bass: 41, chord: [53, 57, 63, 67], mel: [[0, 72, 2, 0.66], [3, 69, 2, 0.6], [6, 70, 1.8, 0.64]], arp: [[0, 57], [3, 60], [6, 65]] },
      { bass: 39, chord: [55, 58, 62, 67], mel: [[0, 77, 2.5, 0.7], [3, 74, 1.5, 0.64], [5, 72, 2.5, 0.66]], arp: [[0, 58], [3, 63], [6, 67]] },
      { bass: 50, chord: [53, 57, 60, 65], mel: [[0, 74, 3, 0.68], [4, 72, 1.5, 0.62], [6, 70, 1.8, 0.64]], arp: [[0, 57], [3, 62], [6, 65]] },
      { bass: 48, chord: [55, 58, 60, 63], mel: [[0, 72, 2, 0.66], [2, 74, 1.5, 0.66], [4, 75, 2, 0.7], [6, 74, 1.5, 0.64]], arp: [[0, 55], [3, 60], [6, 63]] },
      { bass: 41, chord: [53, 58, 60, 67], mel: [[0, 72, 3.5, 0.64], [5, 69, 2.5, 0.58]], arp: [[0, 57], [3, 60], [6, 63]] },
    ],
  },

  peak: {
    id: "peak",
    name: "营业高峰",
    style: "咖啡馆轻快版 · 节奏略微加快",
    bpm: 112,
    swing: 0.11,
    reverb: 0.34,
    gain: 0.9,
    leadVoice: "piano",
    chordVoice: "rhodes",
    arpVoice: "guitar",
    percStyle: "peak",
    // 与「正式营业」同属 Bb Major，无缝提速并增强切分与活力
    bars: [
      { bass: 46, chord: [53, 58, 62, 65], mel: [[0, 74, 1.5, 0.74], [2, 77, 1.5, 0.76], [4, 74, 1.5, 0.7], [6, 72, 1.5, 0.68]], arp: [[1, 62], [3, 65], [5, 62], [7, 65]] },
      { bass: 43, chord: [53, 59, 62, 67], mel: [[0, 74, 2, 0.74], [2, 72, 1.5, 0.7], [4, 70, 1.5, 0.68], [6, 74, 1.5, 0.72]], arp: [[1, 59], [3, 65], [5, 62], [7, 67]] },
      { bass: 48, chord: [55, 58, 62, 63], mel: [[0, 75, 1.5, 0.74], [2, 77, 1.5, 0.76], [4, 79, 2, 0.78], [6, 75, 1.5, 0.7]], arp: [[1, 60], [3, 63], [5, 67], [7, 63]] },
      { bass: 41, chord: [53, 57, 63, 67], mel: [[0, 74, 1.5, 0.72], [2, 72, 1.5, 0.7], [4, 69, 2, 0.68], [6, 72, 1.5, 0.7]], arp: [[1, 57], [3, 63], [5, 65], [7, 63]] },
      { bass: 50, chord: [53, 57, 60, 65], mel: [[0, 77, 1.5, 0.76], [2, 74, 1.5, 0.72], [4, 72, 1.5, 0.7], [6, 74, 1.5, 0.72]], arp: [[1, 60], [3, 65], [5, 62], [7, 65]] },
      { bass: 43, chord: [53, 59, 62, 67], mel: [[0, 79, 2, 0.76], [3, 77, 1.5, 0.72], [5, 74, 2.5, 0.72]], arp: [[1, 59], [3, 65], [5, 67], [7, 65]] },
      { bass: 48, chord: [55, 58, 62, 63], mel: [[0, 75, 1.5, 0.74], [2, 74, 1.5, 0.72], [4, 72, 1.5, 0.7], [6, 70, 1.5, 0.68]], arp: [[1, 60], [3, 63], [5, 67], [7, 63]] },
      { bass: 41, chord: [53, 57, 63, 69], mel: [[0, 72, 2, 0.72], [3, 74, 1.5, 0.72], [5, 77, 2, 0.74]], arp: [[1, 57], [3, 63], [5, 67], [7, 65]] },
    ],
  },

  night: {
    id: "night",
    name: "夜间打烊",
    style: "舒缓钢琴 · 放松感",
    bpm: 66,
    swing: 0,
    reverb: 0.66,
    gain: 0.9,
    leadVoice: "piano",
    chordVoice: "pad",
    arpVoice: "piano",
    percStyle: "none",
    // C Major / A Minor 柔雾钢琴：Am9 -> Fmaj7 -> Cmaj7 -> G6 -> Dm9 -> G13 -> Cmaj7 -> Cmaj9
    bars: [
      { bass: 45, chord: [52, 57, 60, 64], mel: [[0, 71, 3.5, 0.64], [4, 72, 2, 0.62], [6, 69, 2, 0.58]], arp: [[0, 57], [2, 60], [4, 64], [6, 67]] },
      { bass: 41, chord: [53, 57, 60, 64], mel: [[0, 67, 4, 0.6], [5, 69, 2.5, 0.58]], arp: [[0, 53], [2, 57], [4, 60], [6, 64]] },
      { bass: 48, chord: [52, 55, 59, 64], mel: [[0, 71, 3, 0.64], [4, 67, 3.5, 0.58]], arp: [[0, 55], [2, 60], [4, 64], [6, 67]] },
      { bass: 43, chord: [55, 59, 62, 64], mel: [[0, 69, 5, 0.6]], arp: [[0, 55], [2, 59], [4, 62], [6, 64]] },
      { bass: 50, chord: [53, 57, 60, 64], mel: [[0, 72, 3, 0.64], [4, 71, 2, 0.6], [6, 69, 2, 0.58]], arp: [[0, 53], [2, 57], [4, 60], [6, 64]] },
      { bass: 43, chord: [53, 59, 62, 64], mel: [[0, 67, 3.5, 0.62], [4, 69, 3, 0.58]], arp: [[0, 55], [2, 59], [4, 62], [6, 65]] },
      { bass: 48, chord: [52, 55, 59, 64], mel: [[0, 64, 3, 0.6], [4, 67, 3.5, 0.62]], arp: [[0, 52], [2, 55], [4, 59], [6, 64]] },
      { bass: 48, chord: [52, 55, 59, 62], mel: [[0, 72, 6.5, 0.58]], arp: [[0, 55], [2, 60], [4, 62], [6, 64]] },
    ],
  },
};

function bgmMidiHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 判定当前门店是否处于营业高峰（午/晚饭点或早市高峰，或现场排队/在座饱和）
function bgmIsPeakHour(p) {
  const s = p?.s;
  const ops = s?.ops;
  if (!ops?.active || ops.phase !== "open") return false;
  if (s.time >= ops.dayCloseAt) return false;
  const minOfDay = ((s.time % 1440) + 1440) % 1440;
  const hour = minOfDay / 60;
  const today = ops.today;
  const qNow = today?.queueNow || 0;
  const sNow = today?.seatedNow || 0;
  const actors = p.opsLive?.actors?.length || 0;
  if (qNow >= 3 || actors >= 6) return true;
  const room = s.room || (p.lot ? h3(s, p.lot) : null);
  const seats = room?.built?.pieces ? Math.max(2, room.built.pieces.reduce((n, pc) => n + (typeof pieceSeats === "function" ? pieceSeats(pc.id) : 0), 0)) : 4;
  if (qNow + sNow >= Math.max(4, Math.ceil(seats * 0.65))) return true;
  // 午高峰 11:30–13:30、晚高峰 17:30–20:00；早点铺加判 07:00–09:00
  if ((hour >= 11.5 && hour < 13.5) || (hour >= 17.5 && hour < 20)) return true;
  const kinds = typeof shopKinds === "function" ? shopKinds(s) : [];
  if (hour >= 7 && hour < 9 && kinds.some((k) => [1, 4, 7, 13, 34, 40].includes(k))) return true;
  return false;
}

// 根据当前游戏状态与所处界面自动决定背景音乐曲目 ID
function bgmSceneFor(p) {
  if (!p) return "menu";
  if (p.opening?.active) return "menu";
  const s = p.s;
  if (!s) return "menu";
  if (s.done) return "night";
  if (p.overlay?.daySummary) return "night";

  const mapId = s.mapId ?? p.lot?.mapId ?? 0;
  const mapTheme = () => {
    if (mapId === 8) return "mountain";
    if (mapId === 9) return "rural";
    if (mapId === 11) return "ancient";
    if (mapId === 12) return "mall";
    return "street";
  };

  // 在商场楼层图或大地图逛街区选址时播放地域主题曲
  if (p.overlay?.mallMap) return mapTheme();
  const inShopView = !!(p.overlay?.shopScene || (s.sign && (p.overlay || p.panel)));
  if (!inShopView) return mapTheme();

  const hour = (((s.time % 1440) + 1440) % 1440) / 60;
  if (typeof isOperating === "function" && isOperating(s)) {
    const ops = s.ops;
    if (ops.phase === "open") {
      if (s.time >= ops.dayCloseAt || hour >= 21 || hour < 5.5) return "night";
      if (bgmIsPeakHour(p)) return "peak";
      return "open";
    }
    if (hour >= 21 || hour < 5) return "night";
    return "prep";
  }
  return "prep";
}

class BgmEngine {
  constructor() {
    this.enabled = true;
    this.volume = 0.7;
    this.previewId = null;
    this.currentId = null;
    this.desiredId = "menu";
    this.pendingSwitch = null;
    this.ctx = null;
    this.masterGain = null;
    this.reverbSend = null;
    this.activeBus = null;
    this.timer = null;
    this.step = 0;
    this.loopCount = 0;
    this.nextNoteTime = 0;
    this.hidden = false;
    this.unlocked = false;
    this.readStore = null;
    this.writeStore = null;
    this.prefsLoaded = false;
    this.fileAudio = null;
    this.failedFiles = new Set();
    this.usingFile = false;
  }

  bindStorage(p) {
    if (!p || this.prefsLoaded) return;
    if (typeof p.read === "function") this.readStore = (k) => p.read(k);
    if (typeof p.write === "function") this.writeStore = (k, v) => p.write(k, v);
    if (this.readStore) {
      this.prefsLoaded = true;
      this.loadPrefs();
    }
  }

  loadPrefs() {
    try {
      if (!this.readStore) return;
      const raw = this.readStore(BGM_STORAGE_KEY);
      if (!raw) return;
      const obj = JSON.parse(raw);
      if (typeof obj.enabled === "boolean") this.enabled = obj.enabled;
      if (typeof obj.volume === "number" && Number.isFinite(obj.volume)) {
        this.volume = Math.max(0.15, Math.min(1, obj.volume));
      }
    } catch {}
  }

  savePrefs() {
    try {
      if (!this.writeStore) return;
      this.writeStore(BGM_STORAGE_KEY, JSON.stringify({ enabled: this.enabled, volume: this.volume }));
    } catch {}
  }

  hasAudioFile(trackId) {
    return !!(BGM_AUDIO_FILES && BGM_AUDIO_FILES[trackId] && !this.failedFiles.has(trackId));
  }

  fileTargetVolume() {
    return Math.max(0, Math.min(1, this.volume * 0.62));
  }

  fadeAudioElement(audio, targetVol, ms, onDone) {
    if (!audio) return;
    if (audio._bgmFade) {
      clearInterval(audio._bgmFade);
      audio._bgmFade = null;
    }
    const startVol = Number.isFinite(audio.volume) ? audio.volume : 0;
    const steps = Math.max(1, Math.round(ms / 35));
    let cur = 0;
    if (typeof setInterval !== "function") {
      try {
        audio.volume = Math.max(0, Math.min(1, targetVol));
      } catch {}
      onDone?.();
      return;
    }
    audio._bgmFade = setInterval(() => {
      cur++;
      const ratio = Math.min(1, cur / steps);
      try {
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      } catch {}
      if (ratio >= 1) {
        clearInterval(audio._bgmFade);
        audio._bgmFade = null;
        onDone?.();
      }
    }, 35);
  }

  fadeOutFileAudio(ms = 850) {
    const old = this.fileAudio;
    this.fileAudio = null;
    this.usingFile = false;
    if (!old) return;
    this.fadeAudioElement(old, 0, ms, () => {
      try {
        old.pause();
        old.removeAttribute?.("src");
      } catch {}
    });
  }

  fadeOutSynth(ms = 900) {
    this.stopTimer();
    if (!this.ctx || !this.activeBus) return;
    const old = this.activeBus;
    this.activeBus = null;
    const now = this.ctx.currentTime;
    try {
      old.dry.gain.cancelScheduledValues(now);
      old.dry.gain.setTargetAtTime(0.0001, now, ms / 3000);
      old.wet.gain.cancelScheduledValues(now);
      old.wet.gain.setTargetAtTime(0.0001, now, ms / 3000);
      setTimeout(() => {
        try {
          old.in.disconnect();
          old.dry.disconnect();
          old.wet.disconnect();
        } catch {}
      }, ms + 500);
    } catch {}
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AC = typeof globalThis !== "undefined" ? globalThis.AudioContext || globalThis.webkitAudioContext : null;
    if (!AC) return null;
    try {
      const ctx = new AC();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.enabled && !this.hidden ? this.volume * 0.28 : 0.0001;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 4600;
      lp.Q.value = 0.5;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 24;
      comp.ratio.value = 2.6;
      comp.attack.value = 0.02;
      comp.release.value = 0.28;

      master.connect(lp);
      lp.connect(comp);
      comp.connect(ctx.destination);
      this.masterGain = master;

      // 零底噪纯净温暖空间延迟总线（替代易起底噪的白噪脉冲 Convolver）
      const revSend = ctx.createGain();
      revSend.gain.value = 0.32;
      const d1 = ctx.createDelay(1.0);
      d1.delayTime.value = 0.21;
      const d2 = ctx.createDelay(1.0);
      d2.delayTime.value = 0.34;
      const fb1 = ctx.createGain();
      fb1.gain.value = 0.22;
      const fb2 = ctx.createGain();
      fb2.gain.value = 0.2;
      const echoLP = ctx.createBiquadFilter();
      echoLP.type = "lowpass";
      echoLP.frequency.value = 2100;
      const wet = ctx.createGain();
      wet.gain.value = 0.26;

      revSend.connect(d1);
      revSend.connect(d2);
      d1.connect(echoLP);
      d2.connect(echoLP);
      d1.connect(fb1);
      fb1.connect(d2);
      d2.connect(fb2);
      fb2.connect(d1);
      echoLP.connect(wet);
      wet.connect(master);
      this.reverbSend = revSend;

      return ctx;
    } catch {
      return null;
    }
  }

  unlock() {
    this.unlocked = true;
    if (!this.enabled || this.hidden) return;
    if (this.fileAudio && this.fileAudio.paused) {
      this.fileAudio.play?.().catch?.(() => {});
      return;
    }
    if (!this.currentId) {
      this.startTrack(this.previewId || this.desiredId || "menu");
      return;
    }
    if (!this.usingFile && this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume?.().catch?.(() => {});
    }
  }

  setHidden(isHidden) {
    this.hidden = !!isHidden;
    if (this.fileAudio) {
      if (this.hidden) {
        this.fadeAudioElement(this.fileAudio, 0, 220, () => {
          try {
            this.hidden && this.fileAudio?.pause();
          } catch {}
        });
      } else if (this.enabled && this.unlocked) {
        this.fileAudio.play?.().catch?.(() => {});
        this.fadeAudioElement(this.fileAudio, this.fileTargetVolume(), 380);
      }
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.enabled && !this.hidden ? this.volume * 0.28 : 0.0001;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.14);
    if (this.hidden) {
      this.stopTimer();
    } else if (this.enabled && this.unlocked && !this.usingFile) {
      if (this.ctx.state === "suspended") this.ctx.resume?.().catch?.(() => {});
      if (this.currentId) {
        this.nextNoteTime = this.ctx.currentTime + 0.1;
        this.startTimer();
      } else {
        this.startTrack(this.previewId || this.desiredId || "menu");
      }
    }
  }

  setEnabled(on) {
    this.enabled = !!on;
    this.savePrefs();
    if (!this.enabled) {
      this.stopTimer();
      if (this.fileAudio) {
        const cur = this.fileAudio;
        this.fadeAudioElement(cur, 0, 260, () => {
          try {
            !this.enabled && cur.pause();
          } catch {}
        });
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      return;
    }
    this.unlocked = true;
    const targetId = this.previewId || this.desiredId || "menu";
    if (this.ctx && this.masterGain) {
      if (this.ctx.state === "suspended") this.ctx.resume?.().catch?.(() => {});
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, now, 0.18);
    }
    this.startTrack(targetId);
  }

  setVolume(vol) {
    this.volume = Math.max(0.15, Math.min(1, vol));
    this.savePrefs();
    if (this.fileAudio && this.enabled && !this.hidden) {
      this.fadeAudioElement(this.fileAudio, this.fileTargetVolume(), 180);
    }
    if (this.ctx && this.masterGain && this.enabled && !this.hidden) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, now, 0.08);
    }
  }

  preview(trackId) {
    if (!BGM_TRACKS[trackId]) return;
    this.previewId = trackId;
    if (!this.enabled) this.setEnabled(true);
    else this.startTrack(trackId);
  }

  clearPreview(p) {
    this.previewId = null;
    if (p) this.sync(p, true);
  }

  sync(p, immediate = false) {
    this.bindStorage(p);
    const nextId = bgmSceneFor(p);
    this.desiredId = nextId;
    const targetId = this.previewId || nextId;
    if (!this.enabled || this.hidden || !this.unlocked) return targetId;
    if (!this.currentId) {
      this.startTrack(targetId);
      return targetId;
    }
    if (targetId === this.currentId) {
      this.pendingSwitch = null;
      return targetId;
    }
    // 正式营业 ↔ 营业高峰 之间加 3.5 秒防抖，避免客流波动造成频繁切歌
    const isOpenPeakSwap =
      !immediate &&
      ((this.currentId === "open" && targetId === "peak") ||
        (this.currentId === "peak" && targetId === "open"));
    if (isOpenPeakSwap) {
      const now = Date.now();
      if (!this.pendingSwitch || this.pendingSwitch.id !== targetId) {
        this.pendingSwitch = { id: targetId, at: now + 3500 };
        return this.currentId;
      }
      if (now < this.pendingSwitch.at) return this.currentId;
    }
    this.pendingSwitch = null;
    this.startTrack(targetId);
    return targetId;
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  startTimer() {
    this.stopTimer();
    if (typeof setInterval !== "function") return;
    this.timer = setInterval(() => this.scheduler(), 85);
  }

  startFileTrack(trackId, src) {
    if (typeof Audio === "undefined") return false;
    this.fadeOutSynth(750);
    this.fadeOutFileAudio(900);
    try {
      const audio = new Audio(src);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
      const onErr = () => {
        if (this.fileAudio !== audio) return;
        this.failedFiles.add(trackId);
        this.fadeOutFileAudio(120);
        if (this.enabled && !this.hidden && this.currentId === trackId) {
          this.startSynthTrack(trackId);
        }
      };
      audio.addEventListener("error", onErr, { once: true });
      this.fileAudio = audio;
      this.usingFile = true;
      this.currentId = trackId;
      const playRes = audio.play();
      if (playRes && typeof playRes.then === "function") {
        playRes
          .then(() => {
            if (this.fileAudio === audio && this.enabled && !this.hidden) {
              this.fadeAudioElement(audio, this.fileTargetVolume(), 950);
            }
          })
          .catch((err) => {
            if (err && err.name === "NotAllowedError") return;
            onErr();
          });
      } else {
        this.fadeAudioElement(audio, this.fileTargetVolume(), 950);
      }
      return true;
    } catch {
      this.failedFiles.add(trackId);
      return false;
    }
  }

  startTrack(trackId) {
    const track = BGM_TRACKS[trackId] || BGM_TRACKS.menu;
    if (this.hasAudioFile(track.id) && this.startFileTrack(track.id, BGM_AUDIO_FILES[track.id])) {
      return;
    }
    this.startSynthTrack(track.id);
  }

  startSynthTrack(trackId) {
    const track = BGM_TRACKS[trackId] || BGM_TRACKS.menu;
    this.fadeOutFileAudio(850);
    const ctx = this.ensureContext();
    if (!ctx) {
      this.currentId = track.id;
      return;
    }
    if (ctx.state === "suspended") ctx.resume?.().catch?.(() => {});
    const now = ctx.currentTime;
    this.fadeOutSynth(850);

    const input = ctx.createGain();
    input.gain.value = (track.gain || 0.9) * 0.88;
    const dry = ctx.createGain();
    dry.gain.setValueAtTime(0.0001, now);
    dry.gain.linearRampToValueAtTime(1.0, now + 0.95);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.0001, now);
    wet.gain.linearRampToValueAtTime((track.reverb ?? 0.4) * 0.75, now + 0.95);

    input.connect(dry);
    dry.connect(this.masterGain);
    input.connect(wet);
    wet.connect(this.reverbSend);

    this.activeBus = { in: input, dry, wet };
    this.usingFile = false;
    this.currentId = track.id;
    this.step = 0;
    this.loopCount = 0;
    this.nextNoteTime = now + 0.08;
    this.startTimer();
  }

  scheduler() {
    if (!this.ctx || !this.enabled || this.hidden || !this.currentId || !this.activeBus) return;
    if (this.ctx.state === "suspended") return;
    const track = BGM_TRACKS[this.currentId];
    if (!track) return;
    const eighth = 60 / track.bpm / 2;
    const horizon = this.ctx.currentTime + 0.24;
    if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
    while (this.nextNoteTime < horizon) {
      const barIdx = Math.floor(this.step / 8) % track.bars.length;
      const stepInBar = this.step % 8;
      const swingOffset = stepInBar % 2 === 1 ? eighth * (track.swing || 0) : 0;
      const t = this.nextNoteTime + swingOffset;
      this.scheduleStep(track, barIdx, stepInBar, t, eighth);
      this.nextNoteTime += eighth;
      this.step++;
      if (this.step >= track.bars.length * 8) {
        this.step = 0;
        this.loopCount++;
      }
    }
  }

  scheduleStep(track, barIdx, s, t, eighth) {
    const bar = track.bars[barIdx];
    const dest = this.activeBus.in;
    const pass = this.loopCount % 2;

    // 1. 和弦铺底与贝斯
    if (s === 0) {
      const chordDur = eighth * (track.chordVoice === "pad" ? 8.2 : track.chordVoice === "rhodes" ? 5.5 : 4.2);
      const chordVel = track.chordVoice === "pad" ? 0.16 : track.chordVoice === "rhodes" ? 0.22 : 0.2;
      bar.chord.forEach((m, idx) => {
        const strum = track.chordVoice === "guitar" ? idx * 0.022 : idx * 0.012;
        this.playVoice(track.chordVoice, dest, m, t + strum, chordDur, chordVel);
      });
      if (bar.bass) {
        this.playVoice("bass", dest, bar.bass, t, eighth * 3.8, 0.34);
      }
    } else if (s === 4) {
      if (bar.bass) {
        const altBass = track.id === "peak" || track.id === "prep" ? bar.bass + 7 : bar.bass + (pass ? 5 : 0);
        this.playVoice("bass", dest, altBass, t, eighth * 3.5, 0.26);
      }
      if (track.chordVoice === "guitar" || track.chordVoice === "rhodes") {
        const vel = track.id === "peak" ? 0.18 : 0.14;
        bar.chord.forEach((m, idx) => {
          this.playVoice(track.chordVoice, dest, m, t + idx * 0.015, eighth * 3.4, vel);
        });
      }
    } else if (s === 6 && (track.id === "open" || track.id === "peak" || track.id === "mall")) {
      // 轻爵士/波萨切分小反拍和弦
      bar.chord.slice(1).forEach((m, idx) => {
        this.playVoice(track.chordVoice, dest, m, t + idx * 0.01, eighth * 1.6, 0.11);
      });
    }

    // 2. 分解织体 / 特色乐器（古筝流水、木吉他指弹、马林巴木音等）
    if (bar.arp) {
      for (const [as, am] of bar.arp) {
        if (as === s) {
          const arpVel = track.arpVoice === "guzheng" ? 0.24 : track.arpVoice === "wood" ? 0.22 : 0.19;
          const arpDur = track.arpVoice === "guzheng" ? eighth * 3.2 : eighth * 2.2;
          const shift = pass === 1 && track.arpVoice === "guzheng" && s === 3 ? 12 : 0;
          this.playVoice(track.arpVoice, dest, am + shift, t, arpDur, arpVel);
        }
      }
    }

    // 3. 主旋律（第 2 遍加入柔和呼吸与高八度点缀，保持耐听不机械）
    if (bar.mel) {
      for (const [ms, mm, mdur, mvel, mvoice] of bar.mel) {
        if (ms === s) {
          if (pass === 1 && barIdx % 4 === 3 && s >= 4) continue;
          const voice = mvoice || track.leadVoice;
          const vel = (mvel || 0.65) * 0.36 * (0.94 + ((barIdx + s) % 3) * 0.04);
          this.playVoice(voice, dest, mm, t, eighth * (mdur || 2), vel);
        }
      }
    }

    // 4. 极轻柔打击乐律动
    this.schedulePerc(track.percStyle, dest, s, t, barIdx);
  }

  schedulePerc(style, dest, s, t, barIdx) {
    if (!style || style === "none") return;
    if (style === "jazzBrush") {
      if (s === 0 || s === 4) this.playPerc("brush", dest, t, 0.045);
      if (s === 2 || s === 6) this.playPerc("brush", dest, t, 0.065);
      if (s === 5 && barIdx % 2 === 1) this.playPerc("brush", dest, t, 0.032);
    } else if (style === "stroll") {
      if (s === 0) this.playPerc("kick", dest, t, 0.12);
      if (s === 2 || s === 6) this.playPerc("shaker", dest, t, 0.045);
      if (s === 4) this.playPerc("rim", dest, t, 0.07);
    } else if (style === "wood") {
      if (s === 0 || s === 4) this.playPerc("kick", dest, t, 0.1);
      if (s === 2 || s === 6) this.playPerc("rim", dest, t, 0.085);
      if (s === 7 && barIdx % 2 === 1) this.playPerc("rim", dest, t, 0.05);
    } else if (style === "ancient") {
      if (s === 0 && barIdx % 2 === 0) this.playPerc("rim", dest, t, 0.055, 640);
      if (s === 4 && barIdx % 2 === 1) this.playPerc("rim", dest, t, 0.04, 780);
    } else if (style === "lofi") {
      if (s === 0 || s === 5) this.playPerc("kick", dest, t, 0.18);
      if (s === 2 || s === 6) this.playPerc("brush", dest, t, 0.06);
      if (s === 4) this.playPerc("rim", dest, t, 0.07, 1100);
    } else if (style === "prep") {
      if (s === 0 || s === 4) this.playPerc("kick", dest, t, 0.15);
      if (s === 2 || s === 6) this.playPerc("rim", dest, t, 0.08, 1020);
      if (s % 2 === 1) this.playPerc("shaker", dest, t, 0.038);
    } else if (style === "bossa") {
      if (s === 0 || s === 3 || s === 6) this.playPerc("kick", dest, t, 0.1);
      if (s === 2 || s === 5) this.playPerc("rim", dest, t, 0.055, 860);
      if (s % 2 === 0) this.playPerc("brush", dest, t, 0.035);
    } else if (style === "peak") {
      if (s === 0 || s === 3 || s === 4) this.playPerc("kick", dest, t, 0.17);
      if (s === 2 || s === 6) this.playPerc("brush", dest, t, 0.075);
      if (s % 2 === 1) this.playPerc("shaker", dest, t, 0.048);
      if (s === 6) this.playPerc("rim", dest, t, 0.065, 980);
    }
  }

  playVoice(voice, dest, midi, t, dur, vel) {
    const ctx = this.ctx;
    if (!ctx || vel <= 0.001) return;
    const freq = bgmMidiHz(midi);
    const stopAt = t + Math.max(0.12, dur) + 0.35;

    if (voice === "piano") {
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(Math.min(5200, freq * 5.2), t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.5), t + Math.max(0.4, dur));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.012);
      g.gain.exponentialRampToValueAtTime(vel * 0.42, t + Math.min(0.45, dur * 0.4));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq, t);
      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.24;

      o1.connect(flt);
      o2.connect(g2);
      g2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.02);
      o2.stop(stopAt + 0.02);
    } else if (voice === "guitar") {
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(Math.min(4800, freq * 6.5), t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.45), t + 0.26);
      flt.Q.value = 1.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 1.05, t + 0.007);
      g.gain.exponentialRampToValueAtTime(vel * 0.3, t + Math.min(0.32, dur * 0.45));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq, t);
      const o2 = ctx.createOscillator();
      o2.type = "sawtooth";
      o2.frequency.setValueAtTime(freq * 1.0012, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.14;

      o1.connect(flt);
      o2.connect(g2);
      g2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.02);
      o2.stop(stopAt + 0.02);
    } else if (voice === "rhodes") {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.015);
      g.gain.exponentialRampToValueAtTime(vel * 0.52, t + Math.min(0.55, dur * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, t);
      const tine = ctx.createOscillator();
      tine.type = "sine";
      tine.frequency.setValueAtTime(freq * 3, t);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(vel * 0.22, t);
      tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      o1.connect(g);
      tine.connect(tg);
      tg.connect(dest);
      g.connect(dest);
      o1.start(t);
      tine.start(t);
      o1.stop(stopAt + 0.02);
      tine.stop(t + 0.25);
    } else if (voice === "bass") {
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = 380;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.02);
      g.gain.exponentialRampToValueAtTime(vel * 0.45, t + Math.min(0.35, dur * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, t);
      const o2 = ctx.createOscillator();
      o2.type = "triangle";
      o2.frequency.setValueAtTime(freq, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.25;

      o1.connect(flt);
      o2.connect(g2);
      g2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.02);
      o2.stop(stopAt + 0.02);
    } else if (voice === "flute") {
      const g = ctx.createGain();
      const atk = Math.min(0.11, dur * 0.25);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 0.92, t + atk);
      g.gain.setValueAtTime(vel * 0.85, t + Math.max(atk + 0.02, dur * 0.72));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq * 0.992, t);
      o1.frequency.exponentialRampToValueAtTime(freq, t + 0.07);

      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.12;

      // 延迟揉弦（竹笛/风笛自然颤音）
      const vib = ctx.createOscillator();
      vib.frequency.value = 5.2;
      const vg = ctx.createGain();
      vg.gain.setValueAtTime(0, t);
      vg.gain.linearRampToValueAtTime(freq * 0.006, t + 0.28);
      vib.connect(vg);
      vg.connect(o1.frequency);

      o1.connect(g);
      o2.connect(g2);
      g2.connect(g);
      g.connect(dest);

      o1.start(t);
      o2.start(t);
      vib.start(t);
      o1.stop(stopAt + 0.02);
      o2.stop(stopAt + 0.02);
      vib.stop(stopAt + 0.02);
    } else if (voice === "guzheng") {
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(Math.min(6200, freq * 8), t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.8), t + 0.45);
      flt.Q.value = 1.6;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 1.08, t + 0.005);
      g.gain.exponentialRampToValueAtTime(vel * 0.34, t + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.25);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq * 1.005, t);
      o1.frequency.exponentialRampToValueAtTime(freq, t + 0.055);
      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.28;

      o1.connect(flt);
      o2.connect(g2);
      g2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.28);
      o2.stop(stopAt + 0.28);
    } else if (voice === "wood") {
      // 马林巴 / 拇指琴温润木音
      const g = ctx.createGain();
      const end = t + Math.min(0.75, Math.max(0.24, dur * 0.85));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 1.05, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, end);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, t);
      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 3.98, t);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(vel * 0.24, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

      o1.connect(g);
      o2.connect(g2);
      g2.connect(dest);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(end + 0.02);
      o2.stop(t + 0.07);
    } else if (voice === "pad") {
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = 1350;
      const atk = Math.min(0.55, dur * 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 0.72, t + atk);
      g.gain.setValueAtTime(vel * 0.65, t + Math.max(atk + 0.05, dur * 0.75));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.45);

      const o1 = ctx.createOscillator();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(freq * 0.997, t);
      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 1.003, t);

      o1.connect(flt);
      o2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.48);
      o2.stop(stopAt + 0.48);
    } else {
      // synth: 都市舒适电子键音（星港会展城）
      const g = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(2600, t);
      flt.frequency.exponentialRampToValueAtTime(880, t + Math.max(0.3, dur));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 0.9, t + 0.018);
      g.gain.exponentialRampToValueAtTime(vel * 0.4, t + Math.min(0.35, dur * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, t);
      const o2 = ctx.createOscillator();
      o2.type = "triangle";
      o2.frequency.setValueAtTime(freq * 2, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      o1.connect(flt);
      o2.connect(g2);
      g2.connect(flt);
      flt.connect(g);
      g.connect(dest);
      o1.start(t);
      o2.start(t);
      o1.stop(stopAt + 0.02);
      o2.stop(stopAt + 0.02);
    }
  }

  playPerc(kind, dest, t, vel, pitch = 940) {
    const ctx = this.ctx;
    if (!ctx || vel <= 0.001) return;
    if (kind === "kick") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(108, t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.16);
    } else if (kind === "rim") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(pitch, t);
      o.frequency.exponentialRampToValueAtTime(pitch * 0.72, t + 0.032);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.055);
    } else {
      // 纯净轻木击替代白噪鼓刷，彻底杜绝高频嘶嘶底噪
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      const baseP = kind === "shaker" ? 1320 : 780;
      o.frequency.setValueAtTime(baseP, t);
      o.frequency.exponentialRampToValueAtTime(baseP * 0.68, t + 0.028);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * 0.45, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
      o.connect(g);
      g.connect(dest);
      o.start(t);
      o.stop(t + 0.048);
    }
  }
}

var BGM = new BgmEngine();

function bgmVolumeLabel(v) {
  return v <= 0.45 ? "柔和" : v <= 0.78 ? "适中" : "饱满";
}

function bgmTrackInfo(id) {
  return BGM_TRACKS[id] || BGM_TRACKS.menu;
}

// 打开背景音乐设置与 10 首场景配乐试听抽屉
function openBgmMenu(p) {
  BGM.bindStorage(p);
  BGM.unlock();
  const curId = BGM.previewId || bgmSceneFor(p);
  const cur = bgmTrackInfo(curId);
  const sourceTag = (id) => (BGM.hasAudioFile(id) ? "[录音]" : "[合成]");
  const volCycle = () => {
    const next = BGM.volume <= 0.45 ? 0.7 : BGM.volume <= 0.78 ? 1.0 : 0.38;
    BGM.setVolume(next);
    p.toast("背景音乐音量：" + bgmVolumeLabel(next), "ok");
    openBgmMenu(p);
  };
  const openList = () => {
    const opts = [];
    if (BGM.previewId) {
      opts.push([
        "恢复随场景自动切换",
        () => {
          BGM.clearPreview(p);
          p.toast("已恢复按场景自动切换配乐", "ok");
        },
      ]);
    }
    for (const id of BGM_TRACK_ORDER) {
      const tr = BGM_TRACKS[id];
      const mark = curId === id && BGM.enabled ? "♪ " : "";
      opts.push([
        mark + tr.name + " " + sourceTag(id) + " · " + tr.style,
        () => {
          BGM.preview(id);
          p.toast("正在试听：" + tr.name + " " + sourceTag(id), "ok");
          openList();
        },
      ]);
    }
    opts.push(["返回音乐设置", () => openBgmMenu(p)]);
    p.popup(
      "场景配乐试听（共 10 首）",
      "点选任意场景即可实时试听，退出或点顶部按钮可恢复自动随场景切换。",
      ...opts,
    );
  };

  const opts = [
    [
      BGM.enabled ? "关闭背景音乐（静音）" : "开启背景音乐",
      () => {
        BGM.setEnabled(!BGM.enabled);
        p.toast(BGM.enabled ? "已开启背景音乐" : "已静音背景音乐", "ok");
        p.dirty = true;
      },
    ],
    ["切换音量 · 当前：" + bgmVolumeLabel(BGM.volume), volCycle],
    ["试听全部 10 首场景配乐 ›", openList],
  ];
  if (BGM.previewId) {
    opts.push([
      "恢复随场景自动切换",
      () => {
        BGM.clearPreview(p);
        p.toast("已恢复自动随场景切换配乐", "ok");
      },
    ]);
  }
  opts.push(["关闭", () => {}]);

  p.popup(
    "背景音乐 · " + (BGM.enabled ? "播放中" : "已静音"),
    "当前曲目：" +
      cur.name +
      " " +
      sourceTag(curId) +
      "（" +
      cur.style +
      "）" +
      (BGM.previewId ? "\n当前处于手动试听模式，点下方可恢复自动切换。" : "\n已开启自动配乐：随主菜单、各街区地图、筹备、营业、高峰与夜间打烊平滑切换。"),
    ...opts,
  );
}
