export const SIZE = 5
export const ROUNDS = 16

export const SEASONS = ['spring', 'summer', 'autumn', 'winter']
export const SEASON_INFO = {
  spring: { id: 'spring', label: '春雨', vertical: '春 · 微雨', hint: '曲水连携 +2' },
  summer: { id: 'summer', label: '夏风', vertical: '夏 · 清风', hint: '竹亭相邻 +2' },
  autumn: { id: 'autumn', label: '秋月', vertical: '秋 · 明月', hint: '洞门映阁 +3' },
  winter: { id: 'winter', label: '冬雪', vertical: '冬 · 初雪', hint: '雪松映阁 +3' }
}

export const tiles = {
  pavilion: {name:'飞霜亭',kind:'古建',term:'四面借景',note:'木柱撑起攒尖屋盖，四面通透。亭临曲水，檐下可听雨；松枝近檐，又成一景。',rule:'邻曲水、青松或荷塘，每处意境 +3。'},
  walk: {name:'曲廊',kind:'古建',term:'廊随步转',note:'廊以柱列和屋盖引导行步。转折处串起亭、门与楼阁，使游线在疏密间延续。',rule:'四邻接通两处古建，结构 +4。每段廊结算一次，中央台基可作一端。'},
  tower: {name:'斗拱阁',kind:'古建',term:'层叠出挑',note:'铺作承托伸出的檐口，重檐使楼阁层次清晰。登阁可把低处的庭园收入眼底。',rule:'落子时邻曲廊或飞霜亭，结构 +4；孤立时 +1。邻青松另得意境 +3。'},
  gate: {name:'月洞门',kind:'古建',term:'圆洞框景',note:'粉墙开圆洞，把墙后的竹影或山石裁入一幅圆景。人行门中，前后两重空间逐渐交替。',rule:'邻太湖石或翠竹，每处意境 +3。'},
  water: {name:'曲水',kind:'自然',term:'曲岸回流',note:'水面纳天光与倒影。岸线随石脚回转，借一湾水隔开近岸与远亭。',rule:'邻飞霜亭或石拱桥意境 +3，邻太湖石或垂柳意境 +2。'},
  pine: {name:'青松',kind:'自然',term:'松风入檐',note:'松干曲折而针叶成簇。枝条探入檐边，常绿的树冠映衬瓦色，也将风声引到亭中。',rule:'邻飞霜亭或斗拱阁，每处意境 +3。'},
  rock: {name:'太湖石',kind:'自然',term:'孔窍通透',note:'石体的孔洞与瘦脊使光影穿行其间。临池可见倒影，置于月洞门后则成为框中山形。',rule:'邻曲水意境 +2，邻月洞门意境 +3。'},
  bridge: {name:'石拱桥',kind:'古建',term:'一拱跨溪',note:'楔形拱石沿弧相抵，把桥上的重量传向两岸。拱影映入水面，行人也由此得以临流观景。',rule:'邻曲水成「长虹卧波」意境 +3，邻垂柳成「柳岸横桥」意境 +2。'},
  study: {name:'临池书斋',kind:'古建',term:'开窗纳景',note:'书斋将庭景收进案头。一面槛窗向水而开，读书时能听见修竹与风荷。',rule:'邻翠竹成「竹窗读雨」意境 +3，邻荷塘成「荷香入砚」意境 +3。'},
  willow: {name:'垂柳',kind:'自然',term:'柔条拂岸',note:'长枝沿岸低垂，细叶把风的来处写在水面。置柳于桥畔，能柔化石拱的轮廓。',rule:'邻石拱桥成「柳岸横桥」意境 +2，邻曲水成「拂柳涵波」意境 +2。'},
  lotus: {name:'荷塘',kind:'自然',term:'风荷送香',note:'荷叶出水，疏处留出倒影，密处藏下游鱼。临池设窗，可将荷香引入书斋。',rule:'邻临池书斋成「荷香入砚」意境 +3，邻飞霜亭成「亭前听荷」意境 +3。'},
  bamboo: {name:'翠竹',kind:'自然',term:'疏影入窗',note:'竹竿挺直，枝叶疏密相间。用白墙与洞门衬托，可让微风中的叶影成为庭园的一部分。',rule:'邻月洞门或临池书斋，每处意境 +3。'}
}

export const WONDERS = {
  wonder_boat: {
    name: '水榭画舫',
    kind: '奇观',
    term: '临水画舫',
    recipe: '飞霜亭左右或上下被 2 块曲水包围',
    note: '亭台三面环波，飞檐倒映清流，恰似不系之舟泊于宋园碧水之上。',
    rule: '飞霜亭左右或上下被 2 块曲水包围即合体，额外 +8 分并点亮图鉴。'
  },
  wonder_cloud_tower: {
    name: '云中重阁',
    kind: '奇观',
    term: '飞檐重楼',
    recipe: '2 块斗拱阁相邻并连接 1 块曲廊',
    note: '双阁叠檐而起，曲廊蜿蜒相连，层层铺作直入云表。',
    rule: '2 块斗拱阁相邻并连接 1 块曲廊即合体，额外 +8 分并点亮图鉴。'
  },
  wonder_bamboo_grove: {
    name: '曲水竹林',
    kind: '奇观',
    term: '江南绝景',
    recipe: '月洞门 + 太湖石 + 翠竹形成 L 型相邻',
    note: '洞门框景，石骨生烟，修竹疏影婆娑，乃江南小园至雅一隅。',
    rule: '月洞门、太湖石与翠竹呈 L 型相邻即触发江南绝景，额外 +8 分并点亮图鉴。'
  }
}

export const foundation = {name:'古亭台基',kind:'古建',term:'先定基址',note:'叠石成台，托起一园的起点。台基占据中央星位，可作曲廊的一端。',rule:'台基参与曲径通幽，不计入手牌与回合。'}
export const tileInfo = type => type === 'base' ? foundation : (tiles[type] || WONDERS[type])
export const tileKeys = Object.keys(tiles)
export const wonderKeys = Object.keys(WONDERS)

export const patterns = {
  rain:'临水听雨',wind:'松风拂檐',path:'曲径通幽',view:'移步换景',lake:'山水相映',
  arch:'长虹卧波',bank:'柳岸横桥',reading:'竹窗读雨',fragrance:'荷香入砚',willowWater:'拂柳涵波',lotusSong:'亭前听荷',
  support:'重楼稳固',alone:'孤楼失势',
  springRain:'春雨润泽',summerWind:'夏风穿竹',autumnMoon:'秋月窥阁',winterSnow:'雪松映阁',
  xingBonus:'行意添韵',
  wonder_boat:'水榭画舫',wonder_cloud_tower:'云中重阁',wonder_bamboo_grove:'曲水竹林'
}

const pairRules = [
  ['pavilion','water','rain',3], ['pavilion','pine','wind',3], ['tower','pine','wind',3],
  ['gate','rock','view',3], ['gate','bamboo','view',3], ['water','rock','lake',2],
  ['bridge','water','arch',3], ['bridge','willow','bank',2], ['study','bamboo','reading',3],
  ['study','lotus','fragrance',3], ['willow','water','willowWater',2], ['lotus','pavilion','lotusSong',3]
]

const goal = (patron,metric,target) => ({patron,metric,target})
export const commissions = [
  [goal('苏轼','rain',2),goal('营造司','mood',24)],
  [goal('王维','wind',2),goal('营造司','structure',8)],
  [goal('白居易','lake',2),goal('欧阳修','view',2)],
  [goal('文徵明','view',2),goal('营造司','mood',32)],
  [goal('沈括','path',1),goal('李清照','rain',2)],
  [goal('米芾','lake',3),goal('营造司','support',2)]
]

export function goalLabel({metric,target}) {
  return metric==='mood'?'全园意境达 '+target+' 分':metric==='structure'?'全园结构达 '+target+' 分':'筑成 '+target+' 处「'+patterns[metric]+'」'
}
export function goalProgress(game,{metric}) {
  return metric==='mood'||metric==='structure'?game[metric]:game.events.filter(e=>e.kind===metric).length
}
export function neighbors(index) {
  const row=Math.floor(index/SIZE),col=index%SIZE
  return [row>0?index-SIZE:-1,row<SIZE-1?index+SIZE:-1,col>0?index-1:-1,col<SIZE-1?index+1:-1].filter(i=>i>=0)
}

export function currentSeason(game) {
  if (!game) return 'spring'
  if (game.season === null) return null
  if (game.seasonOverride && game.turn < (game.seasonUntil ?? 0)) return game.seasonOverride
  return SEASONS[Math.floor(Math.min(ROUNDS - 1, Math.max(0, game.turn)) / 4)]
}

export function detectWonders(board, focusIndex = null) {
  const found = []
  const seenKinds = new Set()

  // 1. 水榭画舫: 飞霜亭左右或上下被 2 块曲水包围
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== 'pavilion') continue
    const r = Math.floor(i / SIZE), c = i % SIZE
    if (c > 0 && c < SIZE - 1 && board[i - 1] === 'water' && board[i + 1] === 'water') {
      found.push({ kind: 'wonder_boat', anchor: i, cells: [i, i - 1, i + 1] })
      seenKinds.add('wonder_boat')
      break
    }
    if (r > 0 && r < SIZE - 1 && board[i - SIZE] === 'water' && board[i + SIZE] === 'water') {
      found.push({ kind: 'wonder_boat', anchor: i, cells: [i, i - SIZE, i + SIZE] })
      seenKinds.add('wonder_boat')
      break
    }
  }

  // 2. 云中重阁: 2 块斗拱阁相邻并连接 1 块曲廊
  for (let i = 0; i < board.length && !seenKinds.has('wonder_cloud_tower'); i++) {
    if (board[i] !== 'tower') continue
    for (const j of neighbors(i)) {
      if (board[j] !== 'tower' || j < i) continue
      const walk = [...neighbors(i), ...neighbors(j)].find(k => board[k] === 'walk')
      if (walk !== undefined) {
        const anchor = focusIndex === j ? j : i
        found.push({ kind: 'wonder_cloud_tower', anchor, cells: [i, j, walk] })
        seenKinds.add('wonder_cloud_tower')
        break
      }
    }
  }

  // 3. 曲水竹林: 月洞门 + 太湖石 + 翠竹形成 L 型相邻
  for (let p = 0; p < board.length && !seenKinds.has('wonder_bamboo_grove'); p++) {
    if (!['gate', 'rock', 'bamboo'].includes(board[p])) continue
    const r = Math.floor(p / SIZE), c = p % SIZE
    const hList = [c > 0 ? p - 1 : -1, c < SIZE - 1 ? p + 1 : -1].filter(x => x >= 0)
    const vList = [r > 0 ? p - SIZE : -1, r < SIZE - 1 ? p + SIZE : -1].filter(x => x >= 0)
    for (const h of hList) {
      for (const v of vList) {
        const set = new Set([board[p], board[h], board[v]])
        if (set.size === 3 && set.has('gate') && set.has('rock') && set.has('bamboo')) {
          found.push({ kind: 'wonder_bamboo_grove', anchor: p, cells: [p, h, v] })
          seenKinds.add('wonder_bamboo_grove')
          break
        }
      }
      if (seenKinds.has('wonder_bamboo_grove')) break
    }
  }

  return found
}

// One seeded stream supplies both the commission folio and the bag of pieces.
function pick(seed,length){
  const next=(Math.imul(1664525,seed)+1013904223)>>>0
  return [Math.floor(next/4294967296*length),next]
}
function deal(seed,bag,kept,number,excluded=[]){
  const hand=[...kept]
  let pool=[...bag]
  for(let n=0;n<number;n++){
    let available=pool.filter(type=>!hand.includes(type)&&!excluded.includes(type))
    if(!available.length){
      pool=[...tileKeys]
      available=pool.filter(type=>!hand.includes(type)&&!excluded.includes(type))
    }
    const [index,next]=pick(seed,available.length)
    const type=available[index]
    hand.push(type);pool=pool.filter(t=>t!==type);seed=next
  }
  return {hand,bag:pool,seed}
}

export function createGame(seed,online=false){
  const [folio,next]=pick(seed,commissions.length)
  const board=Array(25).fill(null);board[12]='base'
  return {id:seed,board,turn:0,phase:online?'commissioning':'playing',goals:commissions[folio],
    source:'离线委托',mood:0,structure:0,events:[],last:null,charges:2,
    pendingWater:false,pendingMove:false,moveFrom:null,pendingStyle:null,pendingStats:null,
    double:false,freePlay:false,turnMoodBonus:0,
    seasonOverride:null,seasonUntil:0,
    wonders:[],unlockedWonders:[],
    archaicSeal:false,archaicWeight:0,spellFeedback:'',
    revision:0,signature:null,poem:null,...deal(next,tileKeys.filter(t=>t!=='pavilion'),['pavilion'],2)}
}

// Every mood event belongs to a new edge. A corridor may mature when its second endpoint arrives.
export function preview(game,index,type,customBoard=null){
  const sourceBoard=customBoard||game.board
  if(!Number.isInteger(index)||index<0||index>=25||sourceBoard[index]||!tiles[type])return null
  const board=sourceBoard.slice();board[index]=type
  const near=neighbors(index),events=[]
  const season=currentSeason(game)
  const mult=game.double?2:1
  const add=(kind,points,stat,cells)=>events.push({kind,points,stat,cells})

  for(const other of near){
    const rule=pairRules.find(([a,b])=>(a===type&&b===board[other])||(b===type&&a===board[other]))
    if(rule){
      add(rule[2],rule[3]*mult,'mood',[index,other])
      if(season==='spring'&&(type==='water'||board[other]==='water')){
        add('springRain',2*mult,'mood',[index,other])
      }
    }
    if(season==='summer'&&((type==='bamboo'&&board[other]==='pavilion')||(type==='pavilion'&&board[other]==='bamboo'))){
      add('summerWind',2*mult,'mood',[index,other])
    }
    if(season==='autumn'&&((type==='gate'&&board[other]==='tower')||(type==='tower'&&board[other]==='gate'))){
      add('autumnMoon',3*mult,'mood',[index,other])
    }
    if(season==='winter'&&board[other]&&((type==='pine'&&tileInfo(board[other]).kind==='古建')||(tileInfo(type).kind==='古建'&&board[other]==='pine'))){
      add('winterSnow',3*mult,'mood',[index,other])
    }
  }

  for(const i of [index,...near].filter(i=>board[i]==='walk')){
    const ends=neighbors(i).filter(j=>board[j]&&tileInfo(board[j]).kind==='古建')
    if(ends.length>=2&&!game.events.some(e=>e.kind==='path'&&e.cells[0]===i)){
      const endpoints=ends.includes(index)?[index,...ends.filter(j=>j!==index)]:ends
      add('path',4,'structure',[i,...endpoints.slice(0,2)])
    }
  }
  if(type==='tower'){
    const support=near.find(i=>['walk','pavilion'].includes(board[i]))
    if(support===undefined)add('alone',1,'structure',[index])
    else add('support',4,'structure',[index,support])
  }

  if((game.turnMoodBonus||0)>0&&events.some(e=>e.stat==='mood')){
    add('xingBonus',game.turnMoodBonus,'mood',[index])
  }

  const nextWonders=detectWonders(board,index)
  const unlocked=game.unlockedWonders||[]
  const newWonders=nextWonders.filter(w=>!unlocked.includes(w.kind))
  for(const w of newWonders){
    add(w.kind,8,'wonder',w.cells)
  }

  const mood=events.reduce((v,e)=>v+(e.stat==='mood'?e.points:e.stat==='wonder'?4:0),0)
  const structure=events.reduce((v,e)=>v+(e.stat==='structure'?e.points:e.stat==='wonder'?4:0),0)
  return {index,type,events,newWonders,allWonders:nextWonders,mood,structure}
}

function applyBrushPerk(state,style,stats){
  if(style==='kai'){
    const count=state.board.filter(t=>t&&tileInfo(t).kind==='古建').length
    return {...state,structure:state.structure+count,spellFeedback:'楷韵稳固 · 古建结构 +'+count}
  }
  if(style==='xing'){
    return {...state,turnMoodBonus:(state.turnMoodBonus||0)+2,spellFeedback:'行意添韵 · 本回合意境连携 +2'}
  }
  if(style==='cao'){
    const [roll,nextSeed]=pick(state.seed,100)
    const threshold=(stats?.style==='狂放草势'||(stats?.mean||0)>0.75)?70:50
    if(roll<threshold){
      if(!state.double&&roll%2===0){
        return {...state,seed:nextSeed,double:true,spellFeedback:'狂草破局 · 下一手连携翻倍！'}
      }
      return {...state,seed:nextSeed,freePlay:true,spellFeedback:'狂草破局 · 下一手免回合落子！'}
    }
    return {...state,seed:nextSeed,spellFeedback:'草势纵逸 · 未成破局'}
  }
  if(style==='zhuan'){
    return {...state,archaicSeal:true,archaicWeight:(state.archaicWeight||0)+1,spellFeedback:'古篆金石 · 园卷古韵提升，已启古篆印框'}
  }
  return state
}

export function gardenReducer(game,action){
  if(action.type==='start')return action.game
  if(!game||action.id!==game.id)return game
  if(action.type==='goals'&&game.phase==='commissioning'){
    return {...game,goals:action.goals||game.goals,source:action.source,phase:'playing'}
  }
  if(action.type==='finish'&&game.phase==='signing'){
    const fromSeal=action.signature?.brushStyle==='zhuan'
    return {
      ...game,phase:'finished',signature:action.signature,poem:action.poem,
      archaicSeal:game.archaicSeal||fromSeal,
      archaicWeight:(game.archaicWeight||0)+(fromSeal?2:0)
    }
  }
  if(game.phase!=='playing'||action.revision!==game.revision)return game

  if(action.type==='cancelWater'||action.type==='cancelMove'){
    return {...game,pendingWater:false,pendingMove:false,moveFrom:null,pendingStyle:null,pendingStats:null,revision:game.revision+1}
  }

  if(action.type==='pickMove'&&game.pendingMove){
    const idx=action.index
    if(!Number.isInteger(idx)||idx<0||idx>=25||!game.board[idx]||game.board[idx]==='base')return game
    return {...game,moveFrom:game.moveFrom===idx?null:idx,revision:game.revision+1}
  }

  if(action.type==='placeMove'&&game.pendingMove&&game.moveFrom!==null){
    const from=game.moveFrom,to=action.index
    if(!Number.isInteger(to)||to<0||to>=25||game.board[to]||!game.board[from]||game.board[from]==='base')return game
    const movingType=game.board[from]
    const vacated=game.board.slice();vacated[from]=null
    const result=preview(game,to,movingType,vacated)
    if(!result)return game
    const board=vacated;board[to]=movingType
    const unlocked=Array.from(new Set([...(game.unlockedWonders||[]),...result.newWonders.map(w=>w.kind)]))
    let next={
      ...game,board,pendingMove:false,moveFrom:null,
      charges:game.charges-1,revision:game.revision+1,
      mood:game.mood+result.mood,structure:game.structure+result.structure,
      events:[...game.events,...result.events],
      wonders:result.allWonders,unlockedWonders:unlocked,
      last:{...result,movedFrom:from}
    }
    if(game.pendingStyle)next=applyBrushPerk(next,game.pendingStyle,game.pendingStats||action.stats)
    return {...next,pendingStyle:null,pendingStats:null}
  }

  if(action.type==='spell'&&game.charges>0&&!game.pendingWater&&!game.pendingMove){
    const revision=game.revision+1
    const style=action.brushStyle||action.stats?.brushStyle||'kai'
    if(action.spell==='水'){
      return {...game,pendingWater:true,pendingStyle:style,pendingStats:action.stats||null,spellFeedback:'',revision}
    }
    if(action.spell==='移'){
      if(!game.board.some(t=>t&&t!=='base'))return game
      return {...game,pendingMove:true,moveFrom:null,pendingStyle:style,pendingStats:action.stats||null,spellFeedback:'',revision}
    }
    if(action.spell==='韵'){
      if(game.double)return game
      let next={...game,double:true,charges:game.charges-1,revision}
      return applyBrushPerk(next,style,action.stats)
    }
    if(action.spell==='易'){
      let next={...game,...deal(game.seed,game.bag,[],3,game.hand),charges:game.charges-1,revision}
      return applyBrushPerk(next,style,action.stats)
    }
    if(action.spell==='时'){
      const target=SEASONS.includes(action.season)?action.season:SEASONS[(SEASONS.indexOf(currentSeason(game))+1)%4]
      let next={...game,seasonOverride:target,seasonUntil:game.turn+4,charges:game.charges-1,revision}
      return applyBrushPerk(next,style,action.stats)
    }
    return game
  }

  if(action.type!=='place')return game
  const freeWater=game.pendingWater
  const freeExtra=!freeWater&&game.freePlay
  const type=freeWater?'water':action.tile
  if(!freeWater&&!game.hand.includes(type))return game
  const result=preview(game,action.index,type)
  if(!result)return game
  const board=game.board.slice();board[action.index]=type
  const advancesTurn=!freeWater&&!freeExtra
  const turn=game.turn+(advancesTurn?1:0)
  const rest=game.hand.filter(t=>t!==type)
  const cards=freeWater?{}:turn===ROUNDS?{hand:[]}:deal(game.seed,game.bag,rest,1)
  const unlocked=Array.from(new Set([...(game.unlockedWonders||[]),...result.newWonders.map(w=>w.kind)]))
  let next={
    ...game,...cards,board,turn,phase:turn===ROUNDS?'signing':'playing',revision:game.revision+1,
    charges:game.charges-(freeWater?1:0),double:false,
    freePlay:freeExtra?false:game.freePlay,
    pendingWater:false,
    turnMoodBonus:advancesTurn?0:(game.turnMoodBonus||0),
    mood:game.mood+result.mood,structure:game.structure+result.structure,
    events:[...game.events,...result.events],
    wonders:result.allWonders,unlockedWonders:unlocked,
    spellFeedback:'',last:result
  }
  if(freeWater&&game.pendingStyle){
    next=applyBrushPerk(next,game.pendingStyle,game.pendingStats)
    next.pendingStyle=null;next.pendingStats=null
  }
  return next
}

export function summarize(game){
  const counts=Object.fromEntries(tileKeys.map(type=>[type,game.board.filter(t=>t===type).length]))
  const combos=Object.fromEntries(Object.keys(patterns).map(kind=>[kind,game.events.filter(e=>e.kind===kind).length]))
  const buildings=tileKeys.filter(t=>tiles[t].kind==='古建').reduce((sum,t)=>sum+counts[t],0)
  const nature=Object.values(counts).reduce((a,b)=>a+b,0)-buildings
  const met=game.goals.filter(g=>goalProgress(game,g)>=g.target).length
  const archaicBonus=(game.archaicWeight||0)*4
  const total=game.mood+game.structure+archaicBonus
  const effectiveMet=met+(game.archaicWeight>=2?1:0)
  const grade=effectiveMet>=2&&total>=24?'传世名园':effectiveMet||total>=14?'宋韵清居':'雅致小筑'
  return {counts,combos,buildings,nature,met,total,archaicBonus,grade}
}
