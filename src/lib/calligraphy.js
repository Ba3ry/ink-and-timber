export const BRUSH_STYLES = [
  {
    id: 'kai',
    label: '楷书',
    fontFamily: 'var(--font-body)',
    perk: '施墨时，棋盘每处古建额外 +1 结构稳固度',
    baseWidth: 11.5,
    minWidth: 6.5,
    maxWidth: 16.5,
    speedSensitivity: 0.45,
    pressureWeight: 0.35,
    smoothing: 0.68,
    aspect: 0.44,
    angle: -0.65,
    inkAlpha: 0.96,
    flyWhiteFrom: Infinity,
    flyWhiteCount: 0,
    splatterChance: 0,
    linkSilk: false,
    centerTip: false
  },
  {
    id: 'xing',
    label: '行书',
    fontFamily: 'var(--font-title)',
    perk: '施墨后，本回合触发的意境连携额外 +2 分',
    baseWidth: 9.8,
    minWidth: 2.3,
    maxWidth: 21.0,
    speedSensitivity: 2.9,
    pressureWeight: 0.55,
    smoothing: 0.45,
    aspect: 0.31,
    angle: -0.72,
    inkAlpha: 0.93,
    flyWhiteFrom: 1.55,
    flyWhiteCount: 2,
    splatterChance: 0.03,
    linkSilk: true,
    centerTip: false
  },
  {
    id: 'cao',
    label: '草书',
    fontFamily: 'var(--font-vfx)',
    perk: '高风险高回报：施墨有概率触发「狂草破局」',
    baseWidth: 9.0,
    minWidth: 1.6,
    maxWidth: 20.0,
    speedSensitivity: 3.4,
    pressureWeight: 0.5,
    smoothing: 0.32,
    aspect: 0.23,
    angle: -0.78,
    inkAlpha: 0.92,
    flyWhiteFrom: 0.48,
    flyWhiteCount: 5,
    splatterChance: 0.28,
    linkSilk: true,
    centerTip: false
  },
  {
    id: 'zhuan',
    label: '篆书',
    fontFamily: 'var(--font-seal)',
    perk: '中锋玉箸：大幅提升长卷古韵评级并解锁古篆印章边框',
    baseWidth: 6.8,
    minWidth: 6.1,
    maxWidth: 7.4,
    speedSensitivity: 0.12,
    pressureWeight: 0.08,
    smoothing: 0.8,
    aspect: 0.5,
    angle: 0,
    inkAlpha: 0.95,
    flyWhiteFrom: Infinity,
    flyWhiteCount: 0,
    splatterChance: 0,
    linkSilk: false,
    centerTip: true
  }
]

const TRADITIONAL_MAP = {
  韵: '韻',
  时: '時',
  静: '靜',
  风: '風',
  飞: '飛',
  云: '雲',
  园: '園',
  筑: '築',
  梦: '夢',
  兰: '蘭',
  华: '華',
  听: '聽',
  书: '書'
}

export function getBrushStyle(id) {
  return BRUSH_STYLES.find(s => s.id === id) || BRUSH_STYLES[0]
}

export function brushWidthAt(speed, pressure = 0.5, styleId = 'kai') {
  const s = getBrushStyle(styleId)
  if (s.centerTip) {
    return s.baseWidth * (0.95 + 0.08 * pressure) / (1 + speed * s.speedSensitivity * 0.06)
  }
  const span = s.maxWidth - s.minWidth
  const dynamic = s.minWidth + span / (1 + speed * s.speedSensitivity)
  return dynamic * (1 - s.pressureWeight * 0.35 + s.pressureWeight * 0.7 * pressure)
}

/**
 * Returns the visual guide character matching the selected script's glyph set.
 * Traditional-only fonts (草书/篆书) display orthodox forms for characters like 韻/時/靜.
 */
export function guideGlyph(char, styleId) {
  if (styleId === 'cao' || styleId === 'zhuan') {
    return TRADITIONAL_MAP[char] || char
  }
  return char
}
