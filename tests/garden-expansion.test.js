import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame,gardenReducer,preview,tileInfo,tileKeys} from '../src/lib/garden.js'
import {localPoem} from '../src/lib/gardenCurator.js'

test('十二构件皆可发牌，六组新增连携的预览、落定与题联一致',()=>{
  const seen=new Set()
  for(let seed=0;seed<120;seed++){
    const game=createGame(seed*7919)
    assert.equal(new Set(game.hand).size,3)
    game.hand.forEach(t=>seen.add(t))
  }
  assert.equal(tileKeys.length,12)
  assert.deepEqual(seen,new Set(tileKeys))
  for(const [a,b,kind,points] of [
    ['bridge','water','arch',3],['bridge','willow','bank',2],['study','bamboo','reading',3],
    ['study','lotus','fragrance',3],['willow','water','willowWater',2],['lotus','pavilion','lotusSong',3]
  ]){
    for(const [one,two] of [[a,b],[b,a]]){
      const game=createGame(12);game.season=null;game.board[0]=one;game.hand=[two]
      const forecast=preview(game,1,two)
      const next=gardenReducer(game,{type:'place',tile:two,index:1,id:game.id,revision:game.revision})
      assert.equal(next.mood,points);assert.deepEqual(next.last,forecast)
      assert.equal(next.events[0].kind,kind);assert.equal(next.board[1],two)
      assert(tileInfo(two).note)
      const poem=localPoem(next,{char:'清',mean:.4})
      assert.equal([...poem.upper].length,7);assert.equal([...poem.lower].length,7)
    }
  }
})
