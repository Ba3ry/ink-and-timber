import React from 'react'
import {tileInfo} from '../lib/garden'

const ink='#5b5546',timber=['#b28d67','#85694e','#c9ab83'],stone=['#d5cfc0','#beb9aa','#e7e2d6']
const project=(x,y,z=0)=>[x-y,(x+y)*.43-z]
const points=list=>list.map(p=>project(...p).join(',')).join(' ')
function block(x,y,w,d,z,h,palette,key){
  const a=[x,y,z+h],b=[x+w,y,z+h],c=[x+w,y+d,z+h],e=[x,y+d,z+h]
  return <g key={key}><polygon points={points([a,b,c,e])} fill={palette[2]}/>
    <polygon points={points([e,c,[x+w,y+d,z],[x,y+d,z]])} fill={palette[0]}/>
    <polygon points={points([b,c,[x+w,y+d,z],[x+w,y,z]])} fill={palette[1]}/></g>
}
function segment(a,b,color,width,key){
  return <polyline key={key} points={points([a,b])} fill="none" stroke={color} strokeWidth={width}/>
}
function balustrade(x,y,length,alongY=false){
  const p=(t,z)=>alongY?[x,y+t,z]:[x+t,y,z]
  return <g>{[6.5,10].map(z=>segment(p(0,z),p(length,z),'#846f54',1,z))}
    {Array.from({length:6},(_,i)=>segment(p(i*length/5,6.5),p(i*length/5,10),'#90775b',.57,i))}
    {segment(p(length,5),p(length,11.4),'#7b674f',1)}</g>
}
function terrace(w=16){
  return <g>{block(-w,-w,2*w,2*w,0,1.8,stone)}{block(1-w,1-w,2*w-2,2*w-2,1.8,2,stone)}
    {block(-w,-w,2*w,2*w,3.8,1.2,stone)}
    {Array.from({length:5},(_,i)=>segment([-w+2+i*w*.4,w-1,2],[-w+2+i*w*.4,w-1,3.7],'#928977',.38,i))}
    {segment([-w+2,w-2,5.1],[w-2,w-2,5.1],'#b0a997',.35)}
    {segment([w-2,-w+2,5.1],[w-2,w-2,5.1],'#b0a997',.35)}
    {[0,1,2].map(i=>block(-5,w+4-i*2,10,2.3,0,1.4+i*1.2,stone,i))}</g>
}
function canopy(w,d,h,rise,ox=0,oy=0){
  const corners=[[-w,-d],[w,-d],[w,d],[-w,d]]
  const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
  return <g>{[0,3,1,2].map(side=>{
    const a=corners[side],b=corners[(side+1)%4]
    const point=(u,t)=>[ox+(a[0]+(b[0]-a[0])*u)*t,oy+(a[1]+(b[1]-a[1])*u)*t,h+rise*(1-t)**1.8+3.4*Math.abs(2*u-1)**3*t**3]
    const border=[...sample(10,t=>point(0,t)),...sample(16,u=>point(u,1)),...sample(10,t=>point(1,1-t))]
    return <g key={side}><polygon points={points(border)} fill={['#747e74','#65716c','#839087','#5d6964'][side]}/>
      {Array.from({length:16},(_,i)=><polyline key={i} points={points(sample(10,t=>point((i+.5)/16,.065+t*.935)))} fill="none" stroke={i%2?'#455550':'#a5ada0'} strokeWidth=".48"/>)}
      {[.48,.72,.9].map(t=><polyline key={t} points={points(sample(16,u=>point(u,t)))} fill="none" stroke="#49564d" strokeWidth=".26"/>)}
      <polyline points={points(sample(18,u=>point(u,1)))} stroke="#554b3c" strokeWidth="1.35" fill="none"/>
      <polyline points={points(sample(14,t=>point(0,t)))} stroke="#424f49" strokeWidth="1.1" fill="none"/>
    </g>
  })}</g>
}
function frame(w,d,z,h,ox=0,oy=0){
  return <g>{[[-w,-d],[w,-d],[-w,d],[w,d]].map(([a,b],i)=>{
    const x=a+ox,y=b+oy
    return <g key={i}>{block(x-1.5,y-1.5,3,3,z,1.4,stone)}
      {block(x-1,y-1,2,2,z+1.4,h-1.4,timber)}
      {[0,1].map(k=><g key={k}>{block(x-2.1-k*1.1,y-1,4.2+k*2.2,2,z+h-2+k*1.5,1.4,timber)}
        {block(x-1,y-2.1-k,2,4.2+k*2,z+h-1+k*1.5,1.3,timber)}</g>)}</g>
  })}{block(ox-w-1,oy+d-1,w*2+2,2,z+h-1.9,2,timber)}{block(ox+w-1,oy-d-1,2,d*2+2,z+h-1.9,2,timber)}</g>
}
function Pavilion({tower=false}){
  return <g>{terrace(15)}{frame(10,10,5,tower?18:23)}
    {balustrade(-10,10,6)}{balustrade(4,10,6)}{balustrade(10,-10,20,true)}
    {segment([-10,10,tower?20:25],[10,10,tower?20:25],'#715c47',1.3)}
    {segment([10,-10,tower?20:25],[10,10,tower?20:25],'#715c47',1.3)}
    {tower&&<>{canopy(20,18,26,10)}{block(-8,-8,16,16,31,4,timber)}{frame(7.5,7.5,35,13)}
      {Array.from({length:8},(_,i)=>segment([-6+i*1.7,6.9,35],[-6+i*1.7,6.9,45.8],'#756149',.58,i))}
      {[38,43].map(z=>segment([-7,6.9,z],[7,6.9,z],'#806c52',.7,z))}
    </>}
    {canopy(tower?15.5:20,tower?15.5:20,tower?50:31,tower?14:17)}
    <path d={tower?'M-1.4-64q2-5 1.4-7 0 5 1.5 7z':'M-1.4-48q2-4 1.4-6 0 4 1.5 6z'} fill="#655e4b"/></g>
}
function Walk(){
  return <g>{block(-18,-10,35,8,0,3.2,stone)}{block(9,-6,8,22,0,3.2,stone)}
    {frame(15,3.2,3.2,13,-1,-6)}{canopy(18,6,18,5,-1,-6)}
    {frame(3,9,3.2,13,13,5)}{canopy(5.4,11,18.3,5,13,5)}
    {block(-16,-3,25,1,7,1.4,timber)}{block(16,-4,1,19,7,1.4,timber)}</g>
}
function Gate(){
  const wall='M-31 0v-28q14 2 31-2 17-4 31-1v31z M11-12a11 12 0 1 0-22 0a11 12 0 1 0 22 0z'
  return <g transform="matrix(1 .33 0 1 0 0)">{[[-3,-2],[0,0]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y})`} d={wall} fillRule="evenodd" fill={i?'#ded9c9':'#a99f8c'}/>)}
    <ellipse cy="-12" rx="11.9" ry="12.8" fill="none" stroke="#938470" strokeWidth="1.5"/>
    <path d="M-33-29q14 3 32-2 18-4 34-1l-3-3q-13-3-31 1-19 5-30 2z" fill="#68746c"/>
    {Array.from({length:20},(_,i)=><path key={i} d={`M${i*3.2-31} ${-31.5+2*Math.cos(i/6)}l1.4 2`} strokeWidth=".7"/>)}
    <path d="M-31-3h18m26 0h18" stroke="#9b907e"/>
    <g fill="none" stroke="#b7ad9b" strokeWidth=".45"><path d="M-29-5h14m-7 0v2m40-2h12m-4 0v2m-50-20 5 .5m34 3 7-1"/><path d="M-26-6v2m42-3v2"/></g></g>
}
function Water(){
  return <g><path d="M-36 0q4-10 17-10 10 0 16-5 9-5 20 0 6 5 15 7 11 4 4 10-5 4-18 6-10 1-17 6-9 4-15-1-5-4-16-4-13-2-6-9z" fill="#adbbb0" stroke="#8f9e93"/>
    <path d="M-33 3q4 4 12 3t14 3q5 3 13-.5 9-4 19-6-4 6-18 8-7 1-10 4-6 3-12-1-6-5-14-5z" fill="#879f93" stroke="none" opacity=".54"/>
    <path d="M-31 1q7-8 17-7t17-6m-25 18q8 1 15 0m11 2q12-6 19-5m-11-8q6-1 11 2" fill="none" stroke="#e0e1d3" strokeWidth="1.1"/>
    <path d="M-30-4q7-5 12-4m26 20q8-5 16-5m-21-10 8-.5" fill="none" stroke="#718b82" strokeWidth=".6"/>
    {[[22,2,3],[-18,-3,2.5],[-13,-4,2]].map(([x,y,r],i)=><ellipse key={i} cx={x} cy={y} rx={r} ry={r*.38} fill="#7b896f" stroke="none"/>)}</g>
}
function Pine(){
  const clusters=[[-21,-30,13],[-13,-42,12],[5,-48,14],[17,-37,14],[0,-29,12]]
  return <g><path d="M-9 4q8-5 4-14-4-10 3-18 5-7 1-17l3-5q4 12 1 20-6 10-2 19 1 8 9 12l-10-1z" fill="#867258"/>
    <g fill="none" stroke="#665b48" strokeLinecap="round"><path d="M-1-15q-10-4-12-14l-8-4m18 5q10-1 15-7l7-3M2-32q-10-1-12-8l-7-3" strokeWidth="2.2"/>
      <path d="M-5 0q5-8 0-16m3-5 5-9M12-34l1-7m-25 12-2-8" strokeWidth=".8"/></g>
    {clusters.map(([x,y,r],k)=><g key={k} transform={`translate(${x} ${y})`}>
      {Array.from({length:9},(_,i)=>{const dx=(i%5-2)*r*.31,dy=-Math.sin(i*2.2)*2.5-Math.floor(i/5)*2
        return <g key={i} transform={`translate(${dx} ${dy})`}><path d="M-5 2q-1-2 2-3 0-3 3-2 2-4 4 0 4 0 4 3-4 3-13 2z" fill={['#71816c','#526b59','#65765e'][i%3]} stroke="#536651" strokeWidth=".4"/>
          <path d="M-3 1 0-2m0 3 2-4m0 4 3-3m-6 3-1-2" stroke="#3e5747" strokeWidth=".38"/></g>})}</g>)}</g>
}
function Rock(){
  return <g><path fillRule="evenodd" d="M-26 7q4-5 7-12-2-7 4-12 6-3 5-10-1-8 6-10 5 2 6-3l5 2q3 4 0 9 5 5 1 10 4 7 9 4 6-1 5 6-4 7 3 13-9 6-17 5-10 6-25 1z M-8-15q-6 8 0 8 6-2 6-7-2-4-6-1z M3-28q-4 4-1 6 5-1 4-5z M6-3q-4 7 2 5 6-5 3-7z" fill="#b7b6a3"/>
    <path d="M-24 6q9-9 10-17l4-2q-6 10-2 17l-7 4zm18-31q4-6 6-8l-2 11-4 4zm12 14 4-5-1 7-5 7zm10 11 4-7 3 4-5 9-9 3z" fill="#898e7c" fillOpacity=".67" stroke="none"/>
    <g fill="none" stroke="#68715f" strokeWidth=".46">{Array.from({length:23},(_,i)=>{
      const x=-16+(i*13%32),y=5-(i*7%13)
      return <path key={i} d={`M${x} ${y}q1-2 2-3`}/>
    })}</g>
    <g fill="none" stroke="#7a7d6e" strokeWidth=".85"><path d="M-23 6q11-5 9-14m2-4q7-5 6-15l5-6m0 39q-5-6 2-12m4-9 3-6m4 24q2-7 7-11m-29 9 2-6"/>
    {Array.from({length:18},(_,i)=><path key={i} d={`M${-15+i*1.9} ${4+Math.sin(i*2)*2}l2 -4`} strokeWidth=".45"/>)}</g></g>
}
function Bamboo(){
  const stems=[[-10,2,-17,-33],[-4,2,-2,-47],[4,3,9,-40],[10,2,18,-29]]
  return <g>{stems.map(([x,y,a,b],j)=><g key={j}>
    <path d={`M${x} ${y}Q${a} -16 ${a} ${b}`} fill="none" stroke="#697955" strokeWidth="1.4"/>
    {[.32,.52,.72,.9].map((t,i)=>{const px=x+(a-x)*t,py=y+(b-y)*t,dir=(i+j)%2?1:-1
      return <g key={i} transform={`translate(${px} ${py}) scale(${dir} 1)`}>
        <path d="M-1 .5h2M0 0q3-4 9-6" fill="none" stroke="#657456" strokeWidth=".65"/>
        {[0,1,2,3].map(k=><path key={k} transform={`translate(${2+k*1.7} ${-2-k}) rotate(${k%2?38:-25})`} d="M0 0q2-5 7-6-3 5-7 6z" fill={k%2?'#78876a':'#526c52'} stroke="none"/>)}</g>})}</g>)}</g>
}
function WonderBoat(){
  return <g>
    <Water/>
    <path d="M-32 2q16 11 32 10 18-1 33-11l-4-6q-15 8-29 8-14 0-28-7z" fill="#9c7e5d"/>
    <path d="M-29-1q14 7 29 7 15 0 28-7l-3-3q-12 6-25 6-13 0-25-5z" fill="#c7ab82"/>
    <g transform="translate(0 -4) scale(.86)">
      {frame(11,9,4,17)}
      {balustrade(-11,9,22)}
      {canopy(17,15,24,13)}
      <path d="M-1.3-37q2-4 1.3-6 0 4 1.4 6z" fill="#a63429" stroke="none"/>
    </g>
    <circle cx="-21" cy="-2" r="1.4" fill="#a63429" stroke="none"/>
    <circle cx="22" cy="-3" r="1.4" fill="#a63429" stroke="none"/>
  </g>
}
function WonderCloudTower(){
  return <g>
    <path d="M-38-18q11-7 21-2t20-5q12-4 22 3" fill="none" stroke="#9ea49b" strokeWidth="1.2" opacity=".7"/>
    <g transform="translate(-5 2) scale(.88)">
      <Pavilion tower/>
    </g>
    <g transform="translate(10 -12) scale(.72)">
      {frame(8,8,20,16)}
      {canopy(15,15,38,14)}
      <path d="M-1.2-52q1.8-4 1.2-6 0 4 1.3 6z" fill="#a63429" stroke="none"/>
    </g>
    <path d="M-34-36q10-4 19 0m24-12q10-3 18 2" fill="none" stroke="#b9b6a8" strokeWidth="1.1"/>
  </g>
}
function WonderBambooGrove(){
  return <g>
    <g transform="translate(-4 3) scale(.86)"><Water/></g>
    <g transform="translate(-8 0) scale(.85)"><Gate/></g>
    <g transform="translate(11 2) scale(.76)"><Rock/></g>
    <g transform="translate(14 -2) scale(.88)"><Bamboo/></g>
  </g>
}
function Bridge(){
  const arch="M-32 4Q-6-28 31-12v6Q16-10 11 3l-5 2Q9-13-2-9T-23 8l-9 2z"
  return <g><g opacity=".75" transform="translate(0 4) scale(.92 .65)"><Water/></g>
    <g transform="translate(-5 -4)"><path d={arch} fill="#b1ad9c"/></g>
    <path d="M-37 0Q-11-32 26-16l5 4Q-6-26-32 4z" fill="#e2dccc"/>
    <path d={arch} fill="#c9c5b5"/><path d="M-27 5q16-25 31-20 9 3 8 11" fill="none" stroke="#938b79"/>
    {[-28,-19,-9,2,14,26].map((x,i)=>{const y=[0,-8,-14,-17,-16,-14][i];return <g key={x}><path d={`M${x} ${y}v-6l2-1v7z`} fill="#ded8c9"/><circle cx={x+1} cy={y-7} r="1.5" fill="#d2cbb9"/></g>})}
    <path d="M-28-4q22-25 55-13M-18-1l2 2m4-10 2 3m6-7 1 4m7-5-1 4m6-2-2 2" fill="none"/></g>
}
function Study(){
  return <g>{block(-19,-11,38,22,0,3,stone)}{block(-16,-9,32,18,3,18,['#d7cebb','#b9ae98','#ede3d1'])}
    {[-14,-4,6].map(x=><g key={x}>{block(x,9,7,.5,7,9,timber)}
      {[1,3.5,6].map(dx=>segment([x+dx,9.8,7],[x+dx,9.8,16],'#e8d9b9',.55,dx))}
      {segment([x,9.8,12],[x+7,9.8,12],'#e8d9b9',.6)}</g>)}
    {[-16,0,16].map(x=>block(x,9,1.3,1.4,3,18,timber,x))}
    <polygon points={points([[-21,0,31],[21,0,31],[21,13,20],[-21,13,20]])} fill="#788079"/>
    <polygon points={points([[21,0,31],[21,-13,20],[21,13,20]])} fill="#c4ba9e"/>
    {Array.from({length:23},(_,i)=>segment([-21+i*1.86,0,31],[-21+i*1.86,13,20],'#4e5d56',.55,i))}
    {segment([-22,0,31.5],[22,0,31.5],'#495650',1.6)}{segment([-22,13,20],[22,13,20],'#59594b',1.2)}</g>
}
function Willow(){
  return <g><path d="M-7 6Q-1 2-4-14T2-37l4-6q-1 10-4 14-6 10-2 21 1 9 8 12l-10-1z" fill="#8e8067"/>
    {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
      <path d="M1-26Q8-44 24-38M1-32Q9-49 18-43" stroke="#776e58" strokeWidth="1.6" fill="none"/>
      {Array.from({length:12},(_,i)=>{const x=4+i*1.9,y=-39-4*Math.sin(i*.55),len=19+8*Math.sin(i*1.7);return <g key={i} transform={`translate(${x} ${y})`}><path d={`M0 0q8 5 3 ${len}`} fill="none" stroke="#707953" strokeWidth=".64"/>
      {[.2,.39,.58,.76,.92].map((t,k)=><path key={k} transform={`translate(${3.5*Math.sin(t*2)+1.5} ${len*t}) scale(${k%2?1:-1} 1)`} d="M0 0q3 .2 3.5 4.3Q1 3 0 0z" fill={i%3?'#81916a':'#607859'} stroke="none"/>)}</g>})}</g>)}</g>
}
function Lotus(){
  return <g><Water/>{[[-21,-2,8],[-12,3,6],[11,0,10],[21,-4,6],[0,8,8]].map(([x,y,r])=><g key={x} transform={`translate(${x} ${y})`}><path d={`M0 0l${r} 1a${r} ${r*.43} 0 1 0 -2 2z`} fill={x>0?'#80917a':'#939f83'}/><path d="M0 0l-4-1m4 1 2-2m-2 2-4 1" fill="none" stroke="#667b65" strokeWidth=".5"/></g>)}
    {[[-8,-14,1],[14,-19,.8]].map(([x,y,s])=><g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 1q-2 7 1 15" stroke="#718066" fill="none"/>
    {[-48,-24,0,24,48].map(a=><path key={a} transform={`rotate(${a})`} d="M0 1q-4-3-1-10Q3-5 0 1z" fill="#cfaea3" stroke="#997d74" strokeWidth=".5"/>)}</g>)}</g>
}
const art={
  bridge:<Bridge/>,study:<Study/>,willow:<Willow/>,lotus:<Lotus/>,
  pavilion:<Pavilion/>,tower:<Pavilion tower/>,walk:<Walk/>,gate:<Gate/>,
  water:<Water/>,pine:<Pine/>,rock:<Rock/>,bamboo:<Bamboo/>,base:terrace(19),
  wonder_boat:<WonderBoat/>,wonder_cloud_tower:<WonderCloudTower/>,wonder_bamboo_grove:<WonderBambooGrove/>
}
export function TileGlyph({type}){
  return <g stroke={ink} strokeWidth=".68" strokeLinejoin="round" strokeLinecap="round">{art[type]}</g>
}
export function TileArt({type,className=''}){
  return <svg viewBox="-48 -73 96 99" className={'tile-art '+className} role="img" aria-label={tileInfo(type).name+'界画'}><TileGlyph type={type}/></svg>
}
