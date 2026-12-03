import {mechanics} from './mechanics.js'

export const clamp = (n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export function widthAt(speed,pressure=.5){
  return (3.1 + 16.8/(1+speed*2.6))*(.76+.48*pressure)
}

// Short time windows suppress bursts caused by coalesced pointer delivery.
function measureStroke(points, speeds){
  let distance=0, duration=0, bucketLength=0, bucketTime=0, widthSum=0
  const tail=[]
  function flush(){
    if(!bucketTime)return
    const v=Math.min(3.5,bucketLength/bucketTime)
    speeds.push([v,bucketTime])
    tail.push([v,bucketTime])
    bucketLength=0;bucketTime=0
  }
  for(let i=1;i<points.length;i++){
    const p=points[i],a=points[i-1],d=Math.hypot(p.x-a.x,p.y-a.y)
    const dt=Math.max(1,p.t-a.t)
    distance+=d;duration+=dt;bucketLength+=d;bucketTime+=dt
    widthSum+=d*widthAt(d/dt,p.p)
    if(bucketTime>=30)flush()
  }
  flush()
  const last=points.at(-1)
  let remaining=70, endLength=0, endTime=0
  if(last?.releasedAt>last?.t){
    endTime=Math.min(remaining,last.releasedAt-last.t);remaining-=endTime
  }
  for(let i=tail.length-1;i>=0&&remaining>0;i--){
    const [v,dt]=tail[i],part=Math.min(remaining,dt)
    endLength+=v*part;endTime+=part;remaining-=part
  }
  return {distance,duration,widthSum,exit:endLength/Math.max(1,endTime)}
}

export function analyse(strokes,canvas){
  const speeds=[],exits=[]
  let distance=0,duration=0,widthSum=0,concealedLength=0
  for(const stroke of strokes){
    const s=measureStroke(stroke,speeds)
    distance+=s.distance;duration+=s.duration;widthSum+=s.widthSum
    if(s.distance>0)exits.push(s.exit)
    if(stroke[0]?.concealed)concealedLength+=s.distance
  }
  const mean=distance/Math.max(1,duration)
  const sampledMean=speeds.reduce((a,[v,t])=>a+v*t,0)/Math.max(1,duration)
  const variance=speeds.reduce((a,[v,t])=>a+(v-sampledMean)**2*t,0)/Math.max(1,duration)
  const {width,height}=canvas
  const pixels=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data
  let ink=0,mx=0,my=0
  for(let y=0;y<height;y++){
    let row=0
    for(let x=0,i=(y*width)*4+3;x<width;x++,i+=4){
      const alpha=pixels[i];row+=alpha;mx+=(x+.5)*alpha
    }
    ink+=row;my+=(y+.5)*row
  }
  const center=ink?[400*mx/(width*ink),400*my/(height*ink)]:[200,200]
  const coverage=ink/(255*width*height),balance=clamp(1-Math.hypot(center[0]-200,center[1]-200)/220)
  const weight=clamp((widthSum/Math.max(distance,1)-3)/16)
  const style=mean>.98&&variance>.3?'狂放草势':mean>.43?'灵动行意':'沉稳楷韵'
  const exitSpeed=.6*(exits.at(-1)||0)+.4*exits.reduce((a,b)=>a+b,0)/Math.max(1,exits.length)
  const stats={count:strokes.length,distance,mean,variance,coverage,balance,weight,center,style,
    exitSpeed,concealedShare:concealedLength/Math.max(distance,1),
    force:Math.round(45+38*weight+17*clamp(Math.sqrt(variance))),
    order:Math.round(35+40*balance+25*clamp(coverage/.12))}
  return {...stats,...mechanics(stats)}
}
