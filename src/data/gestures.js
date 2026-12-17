export const FINGER_LABELS = [
  'Ibu Jari',
  'Telunjuk',
  'Tengah',
  'Manis',
  'Kelingking'
]

export const NEUTRAL_FLEX = [0, 0, 0, 0, 0]

export const GESTURE_PRESETS = [
  {
    id: 'netral',
    label: 'Netral',
    phrase: '',
    confidence: null,
    description: 'Posisi tangan terbuka siap menerima sinyal sensor.',
    leftFlex: [0, 0, 0, 0, 0],
    rightFlex: [0, 0, 0, 0, 0]
  },
  {
    id: 'halo',
    label: 'Halo',
    phrase: 'Halo',
    confidence: 97,
    description: 'Sapaan awal dengan kelima jari terbuka rileks.',
    leftFlex: [0.05, 0.08, 0.08, 0.1, 0.12],
    rightFlex: [0.05, 0.06, 0.06, 0.08, 0.1]
  },
  {
    id: 'terima-kasih',
    label: 'Terima Kasih',
    phrase: 'Terima Kasih',
    confidence: 95,
    description: 'Jari merapat sedikit melengkung sebagai gestur ucapan terima kasih.',
    leftFlex: [0.18, 0.28, 0.3, 0.32, 0.34],
    rightFlex: [0.18, 0.28, 0.3, 0.32, 0.34]
  },
  {
    id: 'tolong',
    label: 'Tolong',
    phrase: 'Tolong',
    confidence: 94,
    description: 'Ibu jari terbuka tegak dengan empat jari lainnya menekuk.',
    leftFlex: [0.05, 0.82, 0.86, 0.88, 0.9],
    rightFlex: [0.04, 0.84, 0.88, 0.9, 0.9]
  },
  {
    id: 'maaf',
    label: 'Maaf',
    phrase: 'Maaf',
    confidence: 93,
    description: 'Tangan mengepal ringan dengan kelengkungan jari merata.',
    leftFlex: [0.45, 0.65, 0.68, 0.72, 0.74],
    rightFlex: [0.45, 0.65, 0.68, 0.72, 0.74]
  },
  {
    id: 'nama-saya',
    label: 'Nama Saya',
    phrase: 'Nama Saya',
    confidence: 96,
    description: 'Jari telunjuk dan tengah terbuka untuk isyarat perkenalan.',
    leftFlex: [0.48, 0.06, 0.08, 0.82, 0.86],
    rightFlex: [0.48, 0.06, 0.08, 0.82, 0.86]
  }
]
