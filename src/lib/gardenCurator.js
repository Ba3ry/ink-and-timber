import {patterns,summarize,tiles} from './garden.js'

async function callModel(config,instructions,data) {
  const response=await fetch(config.base.replace(/\/+$/,'')+'/chat/completions',{
    method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.key},
    signal:AbortSignal.timeout(10000),
    body:JSON.stringify({model:config.model,temperature:.85,messages:[
      {role:'system',content:instructions},{role:'user',content:JSON.stringify(data)}
    ]})
  })
  if(!response.ok)throw Error('接口请求失败')
  const payload=await response.json()
  const content=payload.choices?.[0]?.message?.content
  return JSON.parse(content.trim().replace(/^```(?:json)?\s*|\s*```$/g,''))
}
const limits={arch:[1,2],bank:[1,2],reading:[1,2],fragrance:[1,2],willowWater:[1,2],lotusSong:[1,2],rain:[1,3],wind:[1,3],path:[1,2],view:[1,3],lake:[1,3],support:[1,2],mood:[16,32],structure:[4,12]}
export async function commissionGame(game,config){
  try{
    const data=await callModel(config,'为一局虚构的宋韵园林游戏拟两份名士委托，可用真实历史文人姓名或营造司。仅返回 JSON 对象，goals 数组恰好两项。每项有 patron（2至6个汉字）、metric 和整数 target。指标不同且数值必须落在所给 ranges 内。', {ranges:limits,patterns,seed:game.id,rounds:16})
    if(!Array.isArray(data.goals)||data.goals.length!==2)throw Error()
    const goals=data.goals.map(({metric,target,patron})=>{
      const range=Object.hasOwn(limits,metric)&&limits[metric]
      if(typeof patron!=='string'||typeof metric!=='string'||!range||!Number.isInteger(target)||target<range[0]||target>range[1]||!/^\p{Script=Han}{2,6}$/u.test(patron))throw Error()
      return {metric,target,patron}
    })
    if(goals[0].metric===goals[1].metric)throw Error()
    return {goals,source:'AI 拟笺'}
  }catch{return {goals:game.goals,source:'离线委托 · 在线拟笺未成'}}
}

const library={
  arch:['卧虹','一弯石拱横清影','两岸微波接远天'],
  bank:['柳岸','垂丝拂过桥头石','浅碧分来柳外春'],
  reading:['听筠','细竹临窗翻翠影','闲书在案待清风'],
  fragrance:['墨荷','满池荷气沾书帙','一砚晴光照素笺'],
  willowWater:['涵柳','细柳垂丝牵水影','微波摇碧送春声'],
  lotusSong:['听荷','细雨过亭鸣翠盖','清香隔水入疏帘'],
  bridge:['横溪','石桥曲度溪头月','幽径斜分岸上苔'],
  study:['芸窗','半窗清影随书转','一案晴光入砚来'],
  willow:['垂碧','风摇细柳垂青线','日映疏枝绣浅纹'],
  lotus:['芰荷','一池翠盖擎晴露','几处红衣映晚霞'],
  rain:['听雨','水近闲亭生细雨','风穿疏牖送清音'],
  wind:['听松','松声入牖秋生座','檐影临阶月满庭'],
  path:['回廊','一径回廊通竹院','数重疏影入闲窗'],
  view:['窥月','圆门借得千重影','小院分来一片秋'],
  lake:['映石','一湾流水涵山骨','半榻清风伴月痕'],
  support:['凌云','重阁凭栏收远岫','长廊转角纳清风'],
  water:['涵波','曲水无声涵月影','疏庭有意纳天光'],
  bamboo:['疏筠','细竹摇风声入座','疏阴过砌月临窗'],
  pine:['栖松','庭前松韵随风起','座上清光逐月来'],
  rock:['叠翠','石骨玲珑藏远岫','庭阴明灭入疏窗'],
  gate:['望月','洞门一径通幽境','庭树千枝接晚晴'],
  pavilion:['倚亭','一亭静对天边月','半卷闲收笔底春'],
  tower:['登临','小阁凭高开远目','疏庭向晚入清吟'],
  walk:['回步','回廊曲折通深院','短牖参差接远天']
}
export function localPoem(game,signature){
  const {combos,counts,buildings,nature,grade}=summarize(game)
  const dominant=Object.keys(combos).filter(k=>library[k]&&combos[k]>0).sort((a,b)=>combos[b]-combos[a])[0]
  const type=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]
  const [motif,upper,lower]=library[dominant||type]||library.pavilion
  const soul=signature.char
  const review='全园置古建'+buildings+'处、山水草木'+nature+'处。'+(dominant?'「'+patterns[dominant]+'」成景'+combos[dominant]+'处，最宜驻足。':'以'+tiles[type].name+'为主景，疏密相间。')+'卷末手书「'+soul+'」，'+(signature.mean>.65?'行笔轻快，为园景添一分流动。':'笔势徐徐，与庭中清景相应。')
  return {title:soul+motif+'园',plaque:motif+'寄'+soul,upper,lower,review,grade,source:'离线题款'}
}
export async function curateGarden(game,signature,config){
  const fallback=localPoem(game,signature)
  if(!config.key)return fallback
  try{
    const {image,...writing}=signature
    const result=await callModel(config,'你是中国园林策展人。根据实际5×5棋盘（按行排列）、连携次数、古建与自然比例和经玩家确认的手书园魂字，作园名、匾额、七言楹联和点评。仅输出JSON。title为3至7个汉字且含园魂字，plaque为3至5个汉字，upper与lower分别严格七个汉字，不加标点，review为30至100字中文。勿虚构棋盘上没有的景物。',{board:game.board.map(t=>t==='base'?'台基':tiles[t]?.name||null),summary:summarize(game),patterns,writing,goals:game.goals})
    const han=(v,min,max)=>typeof v==='string'&&new RegExp('^[\\p{Script=Han}]{'+min+','+max+'}$','u').test(v)
    if(!han(result.title,3,7)||!result.title.includes(signature.char)||!han(result.plaque,3,5)||!han(result.upper,7,7)||!han(result.lower,7,7)||typeof result.review!=='string'||result.review.length<30||result.review.length>100)throw Error()
    const {title,plaque,upper,lower,review}=result
    return {title,plaque,upper,lower,review,grade:fallback.grade,source:'AI 题款'}
  }catch{return {...fallback,source:'离线题款 · 在线题款未成'}}
}
