export const trials = [
  { name: '承压试炼', metric: 'load', label: '承重', action: '屋架徐落，验柱承压', failure: '笔力尚轻，柱难承重' },
  { name: '地动试炼', metric: 'poise', label: '平衡', action: '地动传力，验榫咬合', failure: '重心偏斜，榫卯失衡' },
  { name: '风雨试炼', metric: 'spirit', label: '气韵', action: '斜雨过亭，验檐导水', failure: '出锋滞涩，檐角积水' }
]
export const schools = {
  tang: { name: '盛唐雄浑', aim: '求重求稳', limits: [78, 75, 70], radius: 1.18, spread: 1.15, lift: .83 },
  song: { name: '宋明轻灵', aim: '求韵求巧', limits: [70, 80, 78], radius: .89, spread: .91, lift: 1.21 }
}
export const trialDuration = 2500
const unit = v => Math.max(0, Math.min(1, v))

export function mechanics({mean, coverage, center, variance, exitSpeed, concealedShare, distance}) {
  if (!distance) return {load: 0, poise: 0, spirit: 0}
  const slow = unit(1 - mean / 1.4)
  const ink = unit(coverage / .065)
  // Each stroke contributes in proportion to its length. Only a held stroke gets the multiplier.
  const load = (.62 * slow + .38 * ink) * (1 + .15 * concealedShare)
  const displacement = Math.hypot(center[0] - 200, center[1] - 200) / 200
  const rhythm = unit(Math.sqrt(variance) / .55)
  const finish = unit(exitSpeed / 1.15)
  return {
    load: Math.round(100 * unit(load)),
    poise: Math.round(100 * unit(1 - 1.42 * displacement)),
    spirit: Math.round(100 * (.62 * rhythm + .38 * finish))
  }
}

export function heavySide([x,y]) {
  return Math.abs(x-200) >= Math.abs(y-200) ? (x<200?'左':'右') : (y<200?'上':'下')
}

export function liveHint(stats, stage) {
  if (!stats?.distance) return '起笔稍驻，可蓄墨藏锋'
  if (stats.poise < 68 && stage === 1) return '重心偏' + heavySide(stats.center)
  if (stage === 2 && stats.variance < .12) return '转折放缓，末笔挑锋'
  if (stage === 2 && stats.exitSpeed < .65) return '收笔宜再轻快'
  if (stats.mean > 1.05) return '略显急躁'
  if (stage === 0 && stats.coverage < .025) return '舒展笔画，增添墨量'
  return stats.mean < .48 ? '笔势沉稳' : '行笔流畅'
}

export function judge(stats, stage, school) {
  const rule = trials[stage], limit = schools[school].limits[stage]
  const score = stats[rule.metric], margin = score - limit
  const passed = margin >= 0
  const grade = !passed ? '' : score >= 92 && margin >= 10 ? '传世' : margin >= 6 ? '精工' : '堪用'
  let note
  if (stage === 0) {
    if (!passed && stats.coverage < .042) note = '字幅用墨偏少，柱身受压易曲。横竖写得舒展些，让墨量铺足柱础。'
    else if (!passed) note = '行笔偏疾，柱身尚薄。起笔驻留四分之一秒，再缓缓送出长竖，令柱身蓄力。'
    else note = margin < 6 ? '墨量刚足以承架。若在主竖藏锋缓行，柱径还可加厚，承压更从容。' : '主笔蓄墨充足，柱身厚实，屋架落下时柱脚仍能稳稳传力。'
  } else if (stage === 1) {
    const side = heavySide(stats.center), other = {左:'右',右:'左',上:'下',下:'上'}[side]
    note = !passed || margin < 6 ? side+'侧墨重，'+(passed?'榫口勉强咬合。':'斗拱偏载。')+'宜收'+side+'放'+other+'，将下一笔向格心回护。' : '上下左右墨量相济，地动之时各层拱木交替卸力，榫口复归原位。'
  } else {
    if (!passed && Math.sqrt(stats.variance)/.55 < stats.exitSpeed/1.15) note = '行笔速度过于齐整，翼角曲线欠舒展。先慢写转折，再疾挑末钩，让雨水越檐而出。'
    else if (!passed) note = '转折已有提按，收锋仍缓，檐端容易留水。最后一挑加快，顺势离纸。'
    else note = margin < 6 ? '翼角已能送雨出檐。再拉开转折与挑锋的速度差，雨线会抛得更远。' : '转折有驻，出锋有势。两段笔速拉开了檐角曲线，雨水得以沿翼角远抛。'
  }
  return {stage, school, score, limit, passed, grade, note}
}

// These dimensions are also used by the offline curator when describing the completed work.
export function pavilionProportions([column, joint, roof]) {
  const profile = part => schools[part?.verdict?.school]
  const load = column?.load != null ? column.load / 100 : column?.weight ?? .5
  const poise = joint?.poise != null ? .90 + joint.poise * .0015 : 1
  const rhythm = unit(Math.sqrt(joint?.variance ?? .2))
  const lift = roof?.spirit != null ? roof.spirit / 100 : unit((roof?.mean ?? .55) / 1.45)
  return {
    radius: (5.5 + load * 6) * (profile(column)?.radius ?? 1),
    spread: (.9 + rhythm * .32) * poise * (profile(joint)?.spread ?? 1),
    lift: (11 + lift * 23) * (profile(roof)?.lift ?? 1)
  }
}
