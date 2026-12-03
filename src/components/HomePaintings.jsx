import React,{useEffect,useState} from 'react'
import {Seal} from './Icon'

const folio=[
  {file:'feishuang',title:'飞霜亭图',alt:'飞霜亭临水，青瓦松影相映'},
  {file:'willow-bridge',title:'柳岸横桥图',alt:'新柳垂过石桥，溪水穿过单拱流向远山'},
  {file:'lotus-study',title:'荷塘书斋图',alt:'荷叶间泊着小舟，临池书斋掩映在浅山中'}
]

export default function HomePaintings(){
  const [index,setIndex]=useState(0),[paused,pause]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hidden,hide]=useState(document.hidden)
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const motion=e=>{if(e.matches)pause(true)},visibility=()=>hide(document.hidden)
    media.addEventListener('change',motion);document.addEventListener('visibilitychange',visibility)
    return ()=>{media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility)}
  },[])
  useEffect(()=>{
    if(paused||hidden)return
    const timer=setTimeout(()=>setIndex(i=>(i+1)%folio.length),9000)
    return ()=>clearTimeout(timer)
  },[paused,hidden,index])
  return <>{folio.map((pic,i)=><img key={pic.file} className={'landscape-art folio-painting'+(i===index?' in-view':'')} src={'/art/'+pic.file+'.webp'}
    aria-hidden={i!==index} alt={i===index?pic.alt:''} fetchPriority={i===0?'high':'low'}/>)}
    <div className="art-caption"><span>{folio[index].title}</span><Seal>墨筑</Seal></div>
    <div className="folio-controls" role="group" aria-label="序厅画卷">
      {folio.map((p,i)=><button key={p.file} aria-label={'展看'+p.title} aria-pressed={i===index} onClick={()=>{setIndex(i);pause(true)}}>{['壹','贰','叁'][i]}</button>)}
      <button className="folio-pause" onClick={()=>pause(!paused)} aria-label={paused?'继续轮播':'暂停轮播'}>{paused?'续展':'暂驻'}</button>
    </div></>
}
