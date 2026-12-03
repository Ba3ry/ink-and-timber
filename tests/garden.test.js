import test from 'node:test'
import assert from 'node:assert/strict'
import {createGame,currentSeason,gardenReducer as reduce,neighbors,preview,commissions,summarize} from '../src/lib/garden.js'
import {brushWidthAt,guideGlyph} from '../src/lib/calligraphy.js'
import {localPoem,commissionGame,curateGarden} from '../src/lib/gardenCurator.js'

const act=(game,action)=>reduce(game,{...action,id:game.id,revision:game.revision})
const start=()=>createGame(347)
const fixture=(pieces={},extra={})=>{const g={...start(),...extra};Object.assign(g.board,pieces);return g}

test('四邻边界与双向意境，基础配对与春雨叠加和实际落子一致',()=>{
  assert.deepEqual(neighbors(4),[9,3])
  for(const [a,b,points] of [['pavilion','water',3],['pavilion','pine',3],['tower','pine',3],['gate','rock',3],['gate','bamboo',3],['water','rock',2]]){
    for(const [one,two] of [[a,b],[b,a]]){
      const game=fixture({0:one},{season:null});game.hand=[two,'walk','bamboo']
      const result=preview(game,1,two),next=act(game,{type:'place',index:1,tile:two})
      assert.equal(result.mood,points);assert.equal(next.mood,result.mood);assert.equal(next.structure,result.structure)
      assert.deepEqual(game.board[1],null)
    }
  }
  const baseCheck=fixture({1:'pavilion',5:'rock'},{season:null});assert.equal(preview(baseCheck,0,'water').mood,5)
  const springCheck=fixture({1:'pavilion',5:'rock'})
  assert.equal(currentSeason(springCheck),'spring')
  assert.equal(preview(springCheck,0,'water').mood,9)
})

test('曲廊先后成景只结算一次，重楼按落子当刻判定',()=>{
  const g=fixture({11:'walk'});g.hand=['gate','pine','water']
  const next=act(g,{type:'place',index:10,tile:'gate'})
  assert.equal(next.structure,4);assert.equal(preview(next,6,'pavilion').structure,0)
  assert.equal(preview(fixture({0:'tower',2:'gate'}),1,'walk').structure,4)
  assert.equal(preview(fixture({0:'walk'}),1,'tower').structure,4)
  assert.equal(preview(fixture(),0,'tower').structure,1)
})

test('神通共享两印，点水免费且无重入，韵只倍增下一手意境',()=>{
  let g=fixture({1:'pavilion'},{season:null})
  g=act(g,{type:'spell',spell:'韵'});g=act(g,{type:'spell',spell:'水'})
  const stale={type:'place',index:0,tile:'water',id:g.id,revision:g.revision}
  g=reduce(g,stale);assert.equal(g.turn,0);assert.equal(g.mood,6);assert.equal(g.charges,0)
  assert.equal(g.double,false);assert.equal(reduce(g,stale),g);assert.equal(act(g,{type:'spell',spell:'易'}),g)
  const hand=start(),washed=act(hand,{type:'spell',spell:'易'})
  assert.equal(washed.turn,0);assert.equal(washed.charges,1);assert(washed.hand.every(t=>!hand.hand.includes(t)))
  const tower=fixture({0:'pavilion',2:'pine'});tower.double=true
  assert.equal(preview(tower,1,'tower').structure,4);assert.equal(preview(tower,1,'tower').mood,6)
})

test('天时节气按四回合轮转，「时」神通可强行切换并触发对应四季得分',()=>{
  assert.equal(currentSeason(fixture({},{turn:0})),'spring')
  assert.equal(currentSeason(fixture({},{turn:4})),'summer')
  assert.equal(currentSeason(fixture({},{turn:8})),'autumn')
  assert.equal(currentSeason(fixture({},{turn:12})),'winter')

  let g=fixture({0:'pavilion',5:'gate',15:'walk'})
  g=act(g,{type:'spell',spell:'时',season:'summer'})
  assert.equal(currentSeason(g),'summer')
  assert.equal(preview(g,1,'bamboo').mood,2)

  g=act(g,{type:'spell',spell:'时',season:'autumn'})
  assert.equal(currentSeason(g),'autumn')
  assert.equal(preview(g,6,'tower').mood,3)

  const winter=fixture({0:'walk'},{turn:12})
  assert.equal(currentSeason(winter),'winter')
  assert.equal(preview(winter,1,'pine').mood,3)
})

test('三大古建合体奇观触发+8分且不重复刷分，「移」神通可挪动已置板块',()=>{
  // 水榭画舫: 飞霜亭被两块曲水左右包围
  let g=fixture({0:'water',2:'water'});g.hand=['pavilion','walk','pine']
  g=act(g,{type:'place',index:1,tile:'pavilion'})
  assert(g.unlockedWonders.includes('wonder_boat'))
  assert.equal(g.wonders[0].kind,'wonder_boat')
  // 云中重阁: 2斗拱阁相邻并连接1曲廊
  let g2=fixture({0:'tower',1:'tower'});g2.hand=['walk','water','pine']
  g2=act(g2,{type:'place',index:5,tile:'walk'})
  assert(g2.unlockedWonders.includes('wonder_cloud_tower'))
  // 曲水竹林: 月洞门 + 太湖石 + 翠竹 L型相邻，并测试用「移」拼成
  let g3=fixture({0:'gate',1:'rock',9:'bamboo'});g3.hand=['water','pine','walk']
  g3=act(g3,{type:'spell',spell:'移'})
  assert.equal(g3.pendingMove,true)
  g3=act(g3,{type:'pickMove',index:9})
  assert.equal(g3.moveFrom,9)
  g3=act(g3,{type:'placeMove',index:5})
  assert.equal(g3.board[9],null)
  assert.equal(g3.board[5],'bamboo')
  assert(g3.unlockedWonders.includes('wonder_bamboo_grove'))
  assert.equal(g3.charges,1)
})

test('四体运笔物理差异与对应游戏增益（楷/行/草/篆）有效',()=>{
  assert(brushWidthAt(2.5,.5,'kai')>brushWidthAt(2.5,.5,'cao'))
  assert(Math.abs(brushWidthAt(.1,.5,'zhuan')-brushWidthAt(2.5,.5,'zhuan'))<1)
  assert.equal(guideGlyph('韵','zhuan'),'韻')
  assert.equal(guideGlyph('韵','kai'),'韵')

  // 楷书: 每处古建+1稳固度（默认台基12为古建，再加1飞霜亭=2）
  let kai=fixture({0:'pavilion'})
  kai=act(kai,{type:'spell',spell:'易',brushStyle:'kai'})
  assert.equal(kai.structure,2)

  // 行书: 本回合连携额外+2分
  let xing=fixture({0:'pavilion'},{season:null})
  xing=act(xing,{type:'spell',spell:'易',brushStyle:'xing'})
  assert.equal(xing.turnMoodBonus,2)
  assert.equal(preview(xing,1,'pine').mood,5)

  // 篆书: 提升古韵权重并解锁古篆印章边框
  let zhuan=fixture()
  zhuan=act(zhuan,{type:'spell',spell:'易',brushStyle:'zhuan'})
  assert.equal(zhuan.archaicSeal,true)
  assert.equal(zhuan.archaicWeight,1)
  assert.equal(summarize(zhuan).archaicBonus,4)
})

test('一局十六手，终局不能再落子，题款从实际布局和手书字生成',()=>{
  let g=start()
  for(let i=0;i<16;i++){
    assert.equal(new Set(g.hand).size,3)
    g=act(g,{type:'place',index:g.board.indexOf(null),tile:g.hand[0]})
  }
  assert.equal(g.phase,'signing');assert.equal(g.board.filter(Boolean).length,17)
  assert.equal(act(g,{type:'place',index:24,tile:'water'}),g)
  const sig={char:'逸',mean:.4},poem=localPoem(g,sig)
  assert(poem.title.includes('逸'));assert.equal([...poem.upper].length,7);assert.equal([...poem.lower].length,7)
  assert.equal(summarize(g).buildings+summarize(g).nature,16)
})

test('六组离线委托可抽取，兼容接口返回有效委托，畸形题款自动回退',async t=>{
  assert.equal(commissions.length,6)
  const seen=new Set(Array.from({length:1000},(_,i)=>JSON.stringify(createGame(i*31557).goals)))
  assert.equal(seen.size,6)
  const g=start(),config={base:'https://test.invalid/v1/',key:'mock',model:'test'}
  const mock=t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({goals:commissions[3]})}}]})}))
  assert.equal((await commissionGame(g,config)).source,'AI 拟笺')
  mock.mock.mockImplementation(async()=>({ok:true,json:async()=>({choices:[{message:{content:'{}'}}]})}))
  const result=await curateGarden(g,{char:'静',mean:.3},config);assert.match(result.source,/离线/)
})

test('在线题款携带实际棋盘与确认字意，通过校验后采用返回的匾联',async t=>{
  const g=fixture({0:'pine',1:'pavilion'}),sig={char:'清',mean:.6,image:'data:image/png;base64,privateInk'}
  const expected={title:'清松园',plaque:'松风寄清',upper:'松声入牖秋生座',lower:'檐影临阶月满庭',review:'庭中亭榭与青松相望，长枝掩映屋角。卷末题下一清字，疏笔收住松色，与庭中山林遥相呼应。'}
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://test.invalid/v1/chat/completions')
    const data=JSON.parse(JSON.parse(options.body).messages[1].content)
    assert.equal(data.board[0],'青松');assert.equal(data.board.length,25);assert.equal(data.writing.char,'清')
    assert(!options.body.includes('privateInk'))
    return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(expected)}}]})}
  })
  const result=await curateGarden(g,sig,{base:'https://test.invalid/v1/',model:'test',key:'test'})
  assert.equal(result.source,'AI 题款');assert.equal(result.plaque,expected.plaque)
})
