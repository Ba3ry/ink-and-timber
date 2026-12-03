import React,{useId} from 'react'
import TrialWeather from './TrialWeather'
import {pavilionProportions} from '../lib/mechanics'
// Oblique projection. Structural members share one coordinate system, including the joinery.
const proj=([x,y,z])=>[300+x*.99+y*.58,393+x*.13-y*.29-z]
const pts=points=>points.map(p=>proj(p).map(n=>n.toFixed(2)).join(',')).join(' ')
const poly=(points,fill,key)=> <polygon key={key} points={pts(points)} fill={fill}/>
const line=(a,b,color,width,key)=> <polyline key={key} points={pts([a,b])} fill="none" stroke={color} strokeWidth={width}/>
const plane=(x,y,z,w,d)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]]
function block(x,y,z,w,d,h,palette,key){
  const a=plane(x,y,z,w,d),b=plane(x,y,z+h,w,d)
  return <g key={key}>{poly([a[0],a[1],b[1],b[0]],palette[0])}{poly([a[1],a[2],b[2],b[1]],palette[1])}{poly(b,palette[2])}</g>
}
const stone=['#c9c5b8','#aea99b','#e4e0d4'],wood=['#977453','#69533e','#bc9c75'],woodDark=['#7e6047','#56483a','#ac8965']
const corners=[[-108,85],[108,85],[-108,-85],[108,-85]]
function stonework(){
  return <g>
    {block(-140,-108,0,280,216,6,stone)}{block(-137,-106,6,274,212,5,stone)}
    {block(-132,-101,11,264,202,11,stone)}
    {Array.from({length:12},(_,i)=>line([-127+i*23,-101,11],[-127+i*23,-101,22],'#827c70',.55,i))}
    {block(-136,-105,22,272,210,4,stone)}{block(-140,-109,26,280,218,5,stone)}
    {Array.from({length:5},(_,j)=>{const i=4-j;return block(-42,-163+i*11,0,84,12,6+i*5,stone,i)})}
  </g>
}
function post(x,y,r){
  const [px,py]=proj([x,y,40]),h=129
  return <g key={x+','+y}>
    {block(x-r-3,y-r-3,31,2*r+6,2*r+6,5,stone)}
    <ellipse cx={px} cy={py+2} rx={r+3} ry="4" fill="#b9b5a8"/>
    <g className="test-post"><path d={`M${px-r} ${py} Q${px-r-1} ${py-50} ${px-r+2} ${py-h} L${px+r-2} ${py-h} Q${px+r-1} ${py-50} ${px+r} ${py} Q${px} ${py+5} ${px-r} ${py}Z`} fill="#9a7555"/>
    <path d={`M${px-r+2} ${py-1}l1 -123m3 0-1 121m${r} -1-1 -121`} stroke="#654e3c" opacity=".55" fill="none" strokeWidth=".65"/>
    <ellipse cx={px} cy={py-h} rx={r-1} ry="3" fill="#b99b74"/></g>
  </g>
}
function rail(a,b){
  const [x,y]=a,[u,v]=b, count=8
  return <g>{[51,71].map(z=>block(Math.min(x,u)-1.5,Math.min(y,v)-1.5,z,Math.abs(x-u)+3,Math.abs(y-v)+3,3,woodDark,z))}
    {Array.from({length:count},(_,i)=>{const f=(i+.5)/count;return block(x+(u-x)*f-1.3,y+(v-y)*f-1.3,52,2.6,2.6,20,wood,i)})}</g>
}
function bracket(x,y,spread){
  return <g key={x+','+y}>{[0,1,2].map(i=>{
    const z=169+i*7,len=(8+i*6)*spread
    return <g key={i} className="bracket-tier" style={{'--tier':i}}>{block(x-4,y-4,z,8,8,4,woodDark)}
      {block(x-len,y-3,z+3,len*2,6,3.2,wood)}
      {block(x-3,y-len,z+3,6,len*2,3.2,woodDark)}
      {[-1,1].map(k=><g key={k}>{block(x+k*len-3,y-4,z+5,6,8,4,wood)}{block(x-4,y+k*len-3,z+5,8,6,4,wood)}</g>)}</g>
  })}</g>
}
function roofFrame(lift){
  // Exposed rafter tails follow the overhang and the upward sweep of each corner.
  const rafters=[]
  for(const side of [-1,1]){
    for(let i=-15;i<=15;i++){
      const u=i/15, rise=lift*Math.abs(u)**3.4
      rafters.push(line([u*124,side*95,191+rise*.25],[u*156,side*130,197+rise],'#493d2f',3.2,'r'+side+i))
      rafters.push(line([side*123,u*98,191+rise*.25],[side*157,u*131,197+rise],'#71563c',3.2,'s'+side+i))
    }
  }
  return <g>{rafters}</g>
}
function roof(lift){
  const edge=[[-158,132],[158,132],[158,-132],[-158,-132]]
  function face(a,b,color,index){
    const point=(u,t)=>{const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u
      return [x*t,y*t,199+117*(1-t)**2.15+lift*Math.abs(2*u-1)**3.4*t**3.5]}
    const sequence=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
    const border=[...sequence(24,t=>point(0,t)),...sequence(32,u=>point(u,1)),...sequence(24,t=>point(1,1-t))]
    return <g key={index}>{poly(border,color)}
      {Array.from({length:54},(_,i)=><g key={i}><polyline points={pts(sequence(18,t=>point((i+.5)/54,.025+t*.975)))} stroke="#89938c" strokeWidth="1.75" fill="none"/>
        <polyline points={pts(sequence(18,t=>point((i+.73)/54,.025+t*.975)))} stroke="#293e40" strokeWidth=".8" fill="none"/></g>)}
      {Array.from({length:12},(_,i)=><polyline key={i} points={pts(sequence(28,u=>point(u,.12+i*.075)))} stroke="#273638" strokeWidth=".55" opacity=".8" fill="none"/>)}
      <polyline points={pts(sequence(42,u=>point(u,1)))} stroke="#4b4034" strokeWidth="6" fill="none"/>
      <polyline points={pts(sequence(42,u=>point(u,.995)))} stroke="#a5aaa1" strokeWidth="2.4" fill="none"/>
      <polyline points={pts(sequence(25,t=>point(0,t)))} stroke="#394748" strokeWidth="5" fill="none"/>
      <polyline points={pts(sequence(25,t=>point(0,t)))} stroke="#9da59b" strokeWidth="1.5" fill="none"/>
      {Array.from({length:50},(_,i)=>{const [x,y]=proj(point((i+.5)/50,1));return <ellipse key={i} cx={x} cy={y} rx="1.6" ry="1.35" fill="#83908a" stroke="#3b4949" strokeWidth=".5"/>})}
    </g>
  }
  const [x,y]=proj([0,0,316])
  return <g>{face(edge[0],edge[1],'#64716c',0)}{face(edge[3],edge[0],'#586863',1)}{face(edge[1],edge[2],'#465951',2)}{face(edge[2],edge[3],'#566561',3)}
    <path d={`M${x-8} ${y+3}q2 -4 5 -6q-6 -6 2 -10l1 -9 2 9q7 4 2 10q3 2 5 6z`} fill="#615f50"/>
  </g>
}
function hotPoint(p,id,name,onSelect){
  const [x,y]=proj(p);return <g key={id} className="hotspot" role="button" tabIndex="0" aria-label={'赏析'+name} onClick={()=>onSelect(id)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onSelect(id)}}} transform={`translate(${x} ${y})`}><title>{name} · 点击赏析</title><circle r="13" fill="transparent" stroke="none"/><circle r="7.5" fill="#f4efe6" stroke="#a63429" strokeWidth=".8"/><circle r="3" fill="#a63429" stroke="none"/></g>
}
export default function Pavilion({records=[],trial=null,title='飞霜亭',onSelect=()=>{},svgRef}){
  const parts=trial?[...records,trial.entry]:records
  const {radius:rad,spread,lift}=pavilionProportions(parts)
  const uid=useId().replace(/:/g,''),n=records.length
  const [x,y]=proj([0,-88,161])
  const stage=trial?.verdict.stage
  const group=(i,children)=><g data-layer={i} className={stage===i-1?'under-test':n>=i?'built':'ghost'} key={i} opacity={parts.length>=i?1:.065}>{children}</g>
  return <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 455" className="pavilion" aria-label="飞霜亭分层木构轴测图" stroke="#514b3e" strokeWidth=".85" strokeLinejoin="round" strokeLinecap="round">
    <defs><filter id={'fiber'+uid} x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale=".65"/></filter></defs>
    <g filter={'url(#fiber'+uid+')'}>
      {group(1,<>{stonework()}{corners.slice(0,2).map(([x,y])=>post(x,y,rad))}{rail([-108,85],[108,85])}{rail([108,-85],[108,85])}{rail([-108,-85],[-108,85])}{rail([-108,-85],[-44,-85])}{rail([44,-85],[108,-85])}{[-44,44].map(x=><g key={x}>{block(x-2.5,-87.5,31,5,5,44,wood)}{block(x-3.5,-88.5,75,7,7,2,woodDark)}</g>)}{corners.slice(2).map(([x,y])=>post(x,y,rad))}</>)}
      {group(2,<>{[-85,85].map(y=>block(-116,y-4,157,232,8,10,wood,y))}{[-108,108].map(x=>block(x-4,-90,157,8,180,10,wood,x))}
        {corners.concat([[0,85],[0,-85],[108,0],[-108,0]]).map(([x,y])=>bracket(x,y,spread))}
        {[-96,96].map(y=>block(-130,y-3,191,260,6,8,woodDark,y))}{[-124,124].map(x=>block(x-3,-101,191,6,202,8,woodDark,x))}</>)}
      {group(3,<>{roofFrame(lift)}{roof(lift)}<g transform={`translate(${x} ${y}) skewY(7.5)`}><rect x="-30" y="-7" width="60" height="18" rx="1" fill="#423c31" stroke="#bdab84" strokeWidth="2"/><text x="0" y="6" fill="#e1cf9b" stroke="none" fontSize="11" fontFamily="serif" letterSpacing="2" textAnchor="middle">{title}</text></g></>)}
    </g>
    {trial&&<TrialWeather trial={trial} feet={corners.map(([x,y])=>proj([x,y,40]))} eaves={[proj([-158,-132,199+lift]),proj([158,132,199+lift])]}/>}
    <g data-hotspots="true" visibility={trial?'hidden':undefined}>{n>0&&[hotPoint([-70,-110,16],'base','须弥座',onSelect),hotPoint([108,-85,106],'column','金柱',onSelect)]}{n>1&&hotPoint([108,-85,185],'bracket','斗拱',onSelect)}{n>2&&hotPoint([145,90,215],'roof','翼角',onSelect)}</g>
  </svg>
}
