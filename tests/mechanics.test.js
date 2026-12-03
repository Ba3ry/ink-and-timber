import assert from 'node:assert/strict'
import test from 'node:test'
import {analyse} from '../src/lib/handwriting.js'
import {judge, mechanics, pavilionProportions, schools, trials} from '../src/lib/mechanics.js'

const features = {
  mean: .42, coverage: .045, center: [200, 200], variance: .15,
  exitSpeed: .85, concealedShare: 0, distance: 330
}

test('同一笔迹的门槛、及格和评级取自同一判定', () => {
  for (const [school, profile] of Object.entries(schools)) {
    for (const [stage, rule] of trials.entries()) {
      const threshold = profile.limits[stage]
      const verdict = score => judge({...features, [rule.metric]: score}, stage, school)
      assert.equal(verdict(threshold - 1).passed, false)
      assert.equal(verdict(threshold).grade, '堪用')
      assert.equal(verdict(threshold + 6).grade, '精工')
      assert.equal(verdict(94).grade, '传世')
    }
  }
})

test('藏锋加成只计入该笔的贡献，空白砚台不能得分', () => {
  const base = mechanics(features)
  const bonus = mechanics({...features, concealedShare: .5})
  assert.ok(Math.abs(bonus.load - base.load * 1.075) <= 1)
  assert.equal(bonus.poise, base.poise)
  assert.equal(bonus.spirit, base.spirit)
  assert.deepEqual(mechanics({...features, distance: 0}), {load: 0, poise: 0, spirit: 0})
})

test('偏墨位置从墨层采样，提按和出锋独立影响气韵', () => {
  const data = new Uint8ClampedArray(4 * 8 * 8)
  data[(2 * 8 + 6) * 4 + 3] = 255
  const canvas = {width: 8, height: 8, getContext: () => ({getImageData: () => ({data})})}
  const stroke = [[{x: 100, y: 200, t: 0, p: .5}, {x: 300, y: 200, t: 100, p: .5}]]
  const drawn = analyse(stroke, canvas)
  assert.deepEqual(drawn.center, [325, 125])
  assert.ok(drawn.poise < 15)
  assert.equal(drawn.coverage, 1/64)
  stroke[0][1].releasedAt = 200
  assert.ok(analyse(stroke, canvas).exitSpeed < drawn.exitSpeed)
  assert.ok(mechanics({...features, variance: 0}).spirit < mechanics(features).spirit)
})

test('逐幕切换流派只改变相应构件，既成层沿用原选择', () => {
  const tang = {...features, ...mechanics(features), verdict: {school: 'tang'}}
  const song = {...tang, verdict: {school: 'song'}}
  const heavy = pavilionProportions([tang,tang,tang])
  const light = pavilionProportions([song,song,song])
  assert.ok(heavy.radius > light.radius && heavy.spread > light.spread && heavy.lift < light.lift)
  const mixed = pavilionProportions([tang,song,tang])
  assert.deepEqual(mixed, {...heavy, spread: light.spread})
})
