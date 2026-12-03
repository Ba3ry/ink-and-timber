import {pavilionProportions} from './mechanics.js'
const library=[
  {names:['凝岳亭','厚德亭','栖岩亭'],pairs:[['一柱擎云山色静','千峰入墨水声长'],['石上松风凝古韵','亭前月影入清流']],opening:'缓行处积墨深厚，竖画沉着，如老松植根石间。'},
  {names:['听澜亭','疏云亭','清韵亭'],pairs:[['半檐疏雨听松韵','一水晴岚入画屏'],['松间月过千重影','水上风来一曲秋']],opening:'运笔轻快而有收放，转折处仍留得住墨色。'},
  {names:['凌霄亭','揽风亭','逐云亭'],pairs:[['一笔长风开远岫','四檐飞雨过平湖'],['云从笔底生千壑','月向檐前照一江']],opening:'疾笔纵横，提按之间显出鲜明顿挫，墨隙透出飞白。'}
]
export function offline(records){
  const mean=records.reduce((n,r)=>n+r.mean,0)/records.length
  const variance=records.reduce((n,r)=>n+r.variance,0)/records.length
  const bank=library[mean>.98&&variance>.3?2:mean>.43?1:0]
  const seed=Math.round(records.reduce((n,r)=>n+r.count*7+r.coverage*271+r.balance*103,0))
  const pair=bank.pairs[seed%bank.pairs.length]
  const form=pavilionProportions(records)
  return {title:bank.names[seed%bank.names.length],upper:pair[0],lower:pair[1],
    review:bank.opening+(form.radius>=10.4?'初幕柱身浑厚，稳承层叠铺作。':'初幕木柱清瘦，托起疏朗梁枋。')+(form.lift>=29?'末笔挑起翼角，使亭影有凌波之意。':'末笔收住檐势，使亭影在山水间安定下来。'),source:'离线题款'}
}
export function validInscription(value){
  const line=(s,n)=>typeof s==='string'&&new RegExp('^[\\p{Script=Han}]{'+n+'}$','u').test(s)
  return value&&line(value.title,3)&&line(value.upper,7)&&line(value.lower,7)&&typeof value.review==='string'&&value.review.length>=32&&value.review.length<=100
}
export async function inscribe(records,config){
  const local=offline(records)
  if(!config.key)return local
  try{
    const response=await fetch(config.base.replace(/\/+$/,'')+'/chat/completions',{
      method:'POST',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},
      signal:AbortSignal.timeout(15000),
      body:JSON.stringify({model:config.model,temperature:.75,messages:[
        {role:'system',content:'你是中国书画策展人。根据三幕笔迹实测数据，为亭台写题款。仅输出合法 JSON，字段 title 为三个汉字亭名，upper、lower 各为七个汉字、无标点的上下联，review 为五十至七十字中文点评。将第一幕承重与柱径、末幕气韵与翼角联系，并参照每幕流派。'},
        {role:'user',content:JSON.stringify(records.map(({image,...features})=>features))}
      ]})
    })
    if(!response.ok)throw Error('request')
    const result=await response.json(),text=result.choices?.[0]?.message?.content||''
    const parsed=JSON.parse(text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g,''))
    if(!validInscription(parsed))throw Error('format')
    return {...parsed,source:'AI 题款'}
  }catch{return {...local,source:'离线题款 · 在线服务未能完成题款'}}
}
