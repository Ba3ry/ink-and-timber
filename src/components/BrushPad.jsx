import React,{useRef,useState,useEffect} from 'react'
import {analyse,clamp} from '../lib/handwriting'
import {BRUSH_STYLES,brushWidthAt,getBrushStyle,guideGlyph} from '../lib/calligraphy'
import {sound} from '../lib/audio'
import {Icon} from './Icon'

const SIZE=800

function drawSilkThread(ctx,a,b,alpha=.26){
  const cx=(a.x+b.x)/2+(b.y-a.y)*.08
  const cy=(a.y+b.y)/2-(b.x-a.x)*.08
  ctx.save()
  ctx.strokeStyle=`rgba(34,31,26,${alpha})`
  ctx.lineWidth=.72
  ctx.lineCap='round'
  ctx.beginPath()
  ctx.moveTo(a.x,a.y)
  ctx.quadraticCurveTo(cx,cy,b.x,b.y)
  ctx.stroke()
  ctx.restore()
}

function ink(ctx,a,b,width,oldWidth,v,style){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<.08)return
  const nx=-dy/d,ny=dx/d,steps=Math.ceil(d/1.35)
  for(let i=1;i<=steps;i++){
    const t=i/steps,x=a.x+dx*t,y=a.y+dy*t,w=oldWidth+(width-oldWidth)*t
    const dry=v>style.flyWhiteFrom&&style.id==='cao'
    const alpha=dry?Math.max(.52,style.inkAlpha-(v-style.flyWhiteFrom)*.18):style.inkAlpha
    ctx.fillStyle=`rgba(30,28,24,${alpha})`
    ctx.beginPath()
    if(style.centerTip){
      ctx.arc(x,y,w*.5,0,Math.PI*2)
    }else{
      ctx.ellipse(x,y,w*.5,w*style.aspect,style.angle,0,Math.PI*2)
    }
    ctx.fill()
    if(style.id!=='zhuan'&&style.id!=='kai'){
      for(let j=0;j<2;j++){
        const offset=(Math.random()-.5)*w
        ctx.fillStyle='rgba(43,39,32,.14)'
        ctx.fillRect(x+nx*offset,y+ny*offset,.75,.75)
      }
    }
  }
  if(style.flyWhiteCount>0&&v>style.flyWhiteFrom){
    ctx.save();ctx.globalCompositeOperation='destination-out'
    for(let i=0;i<style.flyWhiteCount;i++){
      const spread=(i-(style.flyWhiteCount-1)/2)/(Math.max(1,style.flyWhiteCount))
      const offset=spread*width*.72+(Math.random()-.5)*1.2
      ctx.strokeStyle=style.id==='cao'?'rgba(0,0,0,.78)':'rgba(0,0,0,.52)'
      ctx.lineWidth=(style.id==='cao'?.45:.28)+clamp((v-style.flyWhiteFrom)/2.2)*.85
      ctx.beginPath()
      ctx.moveTo(a.x+nx*offset,a.y+ny*offset)
      ctx.lineTo(b.x+nx*offset,b.y+ny*offset)
      ctx.stroke()
    }
    ctx.restore()
  }
  if(style.splatterChance>0&&v>.75&&Math.random()<style.splatterChance){
    const count=1+Math.floor(Math.random()*3)
    for(let k=0;k<count;k++){
      const dist=width*(.7+Math.random()*2.1)*(Math.random()<.5?1:-1)
      const sx=b.x+nx*dist+(Math.random()-.5)*6
      const sy=b.y+ny*dist+(Math.random()-.5)*6
      const r=.55+Math.random()*1.35
      ctx.fillStyle=`rgba(34,30,25,${.28+Math.random()*.42})`
      ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill()
    }
  }
}

export default function BrushPad({char,ritual=false,onComplete,locked=false,brushStyle='kai',onStyleChange}){
  const canvas=useRef(null),traces=useRef([]),active=useRef(null),width=useRef(8),lastAnalysis=useRef(0)
  const lastPointRef=useRef(null),prevVectorRef=useRef(null)
  const holdTimer=useRef(null),settleTimer=useRef(null),completed=useRef(false),latest=useRef(null)
  const done=useRef(onComplete);done.current=onComplete
  const [guide,setGuide]=useState(true),[grid,setGrid]=useState(true),[stats,setStats]=useState(null)
  const [writing,setWriting]=useState(false),[ripple,setRipple]=useState(null),[charging,setCharging]=useState(false)
  const activeStyle=getBrushStyle(brushStyle)
  const minimum=ritual?1:({水:4,易:5,韵:6,移:5,时:5}[char]||3)
  const ready=record=>record&&record.count>=minimum&&record.distance>=(ritual?18:120)&&record.coverage>.0005

  function finish(){
    if(completed.current||active.current!==null||locked||!ready(latest.current)||!/^\p{Script=Han}$/u.test(char))return
    completed.current=true;clearTimeout(settleTimer.current)
    done.current({...latest.current,char,brushStyle:activeStyle.id,image:canvas.current.toDataURL('image/png')})
  }
  function context(){return canvas.current.getContext('2d',{willReadFrequently:true})}
  useEffect(()=>{
    context().setTransform(2,0,0,2,0,0)
    return ()=>{clearTimeout(holdTimer.current);clearTimeout(settleTimer.current)}
  },[])

  function point(e){
    const r=canvas.current.getBoundingClientRect()
    return {x:clamp((e.clientX-r.left)/r.width)*400,y:clamp((e.clientY-r.top)/r.height)*400,t:e.timeStamp,p:e.pressure||.5}
  }
  function conceal(p){
    if(p.concealed)return
    p.concealed=true;setCharging(true);setRipple({x:p.x/4,y:p.y/4,key:p.t})
  }
  function start(e){
    if(locked||completed.current||active.current!==null||e.button!==0)return
    clearTimeout(settleTimer.current)
    const node=canvas.current,p=point(e);node.setPointerCapture(e.pointerId);active.current=e.pointerId
    const c=context()
    if(activeStyle.linkSilk&&lastPointRef.current){
      const prev=lastPointRef.current
      const gapD=Math.hypot(p.x-prev.x,p.y-prev.y)
      const gapT=p.t-prev.t
      if(gapD>8&&gapD<115&&gapT<560){
        drawSilkThread(c,prev,p,activeStyle.id==='cao'?.22:.3)
      }
    }
    traces.current.push([p]);width.current=activeStyle.baseWidth;prevVectorRef.current=null
    setWriting(true);setRipple(null);setCharging(false)
    holdTimer.current=setTimeout(()=>conceal(p),250)
    c.fillStyle=`rgba(34,32,28,${activeStyle.inkAlpha})`;c.beginPath()
    if(activeStyle.centerTip)c.arc(p.x,p.y,activeStyle.baseWidth*.5,0,Math.PI*2)
    else c.ellipse(p.x,p.y,activeStyle.baseWidth*.45,activeStyle.baseWidth*activeStyle.aspect,activeStyle.angle,0,Math.PI*2)
    c.fill()
    sound('paper')
  }
  function move(e){
    if(active.current!==e.pointerId)return
    const raw=e.nativeEvent.getCoalescedEvents?.(),events=raw?.length?raw:[e]
    const stroke=traces.current.at(-1),ctx=context()
    for(const event of events){
      const p=point(event),a=stroke.at(-1),d=Math.hypot(p.x-a.x,p.y-a.y)
      if(d<(stroke.length===1?2:.25))continue
      if(stroke.length===1){
        clearTimeout(holdTimer.current)
        if(p.t-a.t>=250)conceal(a)
        a.t=Math.max(a.t,p.t-24)
      }
      if(activeStyle.linkSilk&&prevVectorRef.current&&d>3){
        const pv=prevVectorRef.current
        const dot=(pv.dx*(p.x-a.x)+pv.dy*(p.y-a.y))/(pv.d*d)
        if(dot<.25)drawSilkThread(ctx,a,p,.32)
      }
      prevVectorRef.current={dx:p.x-a.x,dy:p.y-a.y,d}
      const v=d/Math.max(1,p.t-a.t)
      const targetW=brushWidthAt(v,p.p,activeStyle.id)
      const w=width.current*activeStyle.smoothing+targetW*(1-activeStyle.smoothing)
      ink(ctx,a,p,w,width.current,v,activeStyle);width.current=w;stroke.push(p)
    }
    if(e.timeStamp-lastAnalysis.current>140){
      lastAnalysis.current=e.timeStamp;setStats(analyse(traces.current,canvas.current))
    }
  }
  function end(e){
    if(active.current!==e.pointerId)return
    if(e.type==='pointerup')move(e)
    clearTimeout(holdTimer.current);active.current=null;setWriting(false);setCharging(false)
    const lastStroke=traces.current.at(-1),endPoint=lastStroke?.at(-1)
    if(endPoint){endPoint.releasedAt=e.timeStamp;lastPointRef.current=endPoint}
    const report=analyse(traces.current,canvas.current);setStats(report)
    latest.current=report
    if(!ritual&&ready(report)&&e.type==='pointerup')settleTimer.current=setTimeout(finish,1200)
  }
  function clear(){
    clearTimeout(holdTimer.current);clearTimeout(settleTimer.current);active.current=null
    context().clearRect(0,0,400,400);traces.current=[];latest.current=null;lastPointRef.current=null;prevVectorRef.current=null
    setWriting(false);setRipple(null);setCharging(false);setStats(null)
  }
  function switchStyle(id){
    if(locked||writing||id===activeStyle.id)return
    onStyleChange?.(id)
  }

  return <div className="ink-desk">
    <div className="calligraphy-bar" role="radiogroup" aria-label="书写书体">
      {BRUSH_STYLES.map(s=><button key={s.id} type="button" role="radio" aria-checked={s.id===activeStyle.id} disabled={locked||writing} onClick={()=>switchStyle(s.id)}>{s.label}</button>)}
    </div>
    <p className="calligraphy-perk">{activeStyle.perk}</p>
    <div className="pad-toolbar"><span>临摹砚台 · {activeStyle.label}</span><div><button aria-pressed={grid} title="切换米字格" onClick={()=>setGrid(!grid)}><Icon name="grid" size={16}/>米格</button><button aria-pressed={guide} onClick={()=>setGuide(!guide)}><Icon name="eye" size={16}/>范字</button></div></div>
    <div className="pad-square">
      {grid&&<svg className="rice-grid" viewBox="0 0 400 400"><path d="M0 0 400 400M400 0 0 400M200 0v400M0 200h400" fill="none" stroke="#b99685" strokeDasharray="5 5"/></svg>}
      {guide&&<span className="model-char" style={{fontFamily:activeStyle.fontFamily}}>{guideGlyph(char,activeStyle.id)}</span>}
      <canvas aria-label={'以'+activeStyle.label+'书写「'+char+'」的画布'} ref={canvas} width={SIZE} height={SIZE} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
      {ripple&&<i key={ripple.key} className="hold-ring" style={{left:ripple.x+'%',top:ripple.y+'%'}}/>}
      {(writing||stats)&&<small className="edge-hint">{charging?'藏锋':(stats?.style||'落墨')}</small>}
    </div>
    <p className="pad-status" role="status">{locked?'正在题款…':ritual?(stats?stats.count+' 笔 · '+stats.style:'请在宣纸上写下园魂字'):ready(stats)?'停笔片刻，即施此法':'依范字书写 · 已落 '+(stats?.count||0)+' 笔，满 '+minimum+' 笔可施墨'}</p>
    <div className="pad-actions"><button className="secondary" disabled={locked||writing} onClick={clear}><Icon name="reset" size={16}/>洗砚重书</button>
      <button className="primary" disabled={locked||writing||!ready(stats)||!/^\p{Script=Han}$/u.test(char)} onClick={finish}><Icon name="brush" size={17}/>{ritual?'封卷题匾':'落印施墨'}</button></div>
  </div>
}
