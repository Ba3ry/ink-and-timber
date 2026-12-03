import React from 'react'

// Axonometric plate of the stepped base, with recessed waist and lotus mouldings.
export default function StoneStudy(){
  const project=(x,y,z)=>[250+x*.91+y*.51,212+x*.20-y*.32-z]
  const corners=(w,d,h)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>project(x,y,h))
  const points=arr=>arr.map(p=>p.join(',')).join(' ')
  const levels=[[158,108,0],[158,108,10],[153,103,13],[149,99,16],[149,99,22],[143,93,25],
    [133,83,34],[132,82,40],[127,77,42],[127,77,66],[133,83,68],[133,83,74],
    [145,95,85],[150,100,89],[151,101,94],[158,108,96],[158,108,102]]
  const layer=(level,i)=>{
    const a=corners(...level),b=corners(...levels[i+1])
    return <g key={i}>{[0,1].map((side)=><polygon key={side} points={points([a[side],a[side+1],b[side+1],b[side]])}
      strokeWidth=".82" fill={side===0?(i%3===0?'#e2dacb':'#eae3d6'):(i%3===0?'#c7bdaa':'#d7cebe')}/>)}</g>
  }
  const markings=(side,limit)=>{
    const p=(t,z)=>side===0?project(t,-77,z):project(127,t,z)
    return Array.from({length:limit},(_,i)=>{
      const half=side===0?127:77,step=2*half/limit,t=-half+i*step
      const rect=[p(t+4,44),p(t+step-4,44),p(t+step-4,64),p(t+4,64)]
      const xx=t+step/2,cy=project(side===0?xx:127,side===0?-77:xx,54)
      return <g key={i}><polygon points={points(rect)} fill="none" strokeWidth=".65"/>
        <path d={`M${p(t+8,53)} Q${p(xx-7,53)} ${p(xx,60)} Q${p(xx+7,53)} ${p(t+step-8,53)} Q${p(xx+7,53)} ${p(xx,47)} Q${p(xx-7,53)} ${p(t+8,53)}Z`} fill="none" strokeWidth=".7"/>
        <circle cx={cy[0]} cy={cy[1]} r="1.1" fill="#827764"/></g>
    })
  }
  return <svg className="stone-study" viewBox="0 0 500 305" role="img" aria-label="须弥座轴测线稿，可见上下枋、束腰及层叠石座" stroke="#625948" strokeLinejoin="round">
    <defs><pattern id="stone-hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#6e624f" strokeWidth=".45" opacity=".35"/></pattern></defs>
    {levels.slice(0,-1).map(layer)}
    <polygon points={points(corners(158,108,102))} fill="#e9e2d5"/>
    <polygon points={points(corners(149,99,102))} fill="none" strokeWidth=".55"/>
    {[0,1].map(side=><g key={side}>{markings(side,side===0?5:3)}
      {[26,76].map((h,row)=>Array.from({length:side===0?18:11},(_,i)=>{
        const width=side===0?143:93,step=width*2/(side===0?18:11),a=-width+i*step
        const projectPetal=(t,z)=>side===0?project(t,-(row?91:92),z):project(row?141:142,t,z)
        return <path key={i} d={`M${projectPetal(a,h+2)}Q${projectPetal(a+step*.18,h+6)} ${projectPetal(a+step*.5,h+8)}Q${projectPetal(a+step*.82,h+6)} ${projectPetal(a+step,h+2)}`} strokeWidth=".65" fill="none"/>
      }))}
    </g>)}
    {levels.slice(0,-1).map((level,i)=>{const a=corners(...level),b=corners(...levels[i+1]);return <polygon key={i} points={points([a[1],a[2],b[2],b[1]])} stroke="none" fill="url(#stone-hatch)"/>})}
  </svg>
}
