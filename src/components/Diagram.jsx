import React from 'react'
export default function Diagram({id}){
  const stone=id==='base',post=id==='column',bracket=id==='bracket'
  const box=(x,y,w,h,d,key)=><g key={key}><path d={`M${x} ${y}l${w} 8 ${d} -10 -${w} -8Z m0 0v${h}l${w} 8 ${d} -10v-${h}m-${d} 10v${h}`}/></g>
  return <svg className="diagram" viewBox="0 0 250 108" aria-label="构件轴测结构示意图" fill="none" stroke="#625d51" strokeWidth="1.25" strokeLinejoin="round">
    <g stroke="#beb7a7" strokeDasharray="3 4"><path d="M49 87 194 22M65 26l138 40M128 5v92"/></g>
    {stone?<>{box(74,74,83,8,23)}{box(80,61,72,9,23)}{box(85,49,60,9,23)}<path d="M109 39v-22m21 25V20m-22 21q12 6 22 2"/></>:post?<>{box(87,78,52,6,19)}<path d="M104 72l5-57q7-4 16 1l2 58q-12 5-23-2zM109 68l3-48m11 49-2-47"/><ellipse cx="117" cy="16" rx="8" ry="2.7"/><path d="M101 75q15-8 29 1" /></>:bracket?<>{box(110,78,22,8,13)}{[0,1,2].map(i=><g key={i}>{box(96-i*10,65-i*16,49+20*i,4,14)}{box(91-i*10,55-i*16,10,7,14)}{box(139+i*10,63-i*16,11,7,14)}{box(113,55-i*16,14,7,14)}</g>)}</>:<>{Array.from({length:12},(_,i)=><path key={i} d={`M${63+i*5.7} ${16+i*.8}q23 48 74 44q16 -2 26 -14`}/>)}<path d="M63 16q21 53 76 48l61-11m-62 13-1 8 65-12M85 72l50 13 47-17M111 81v14m39-15v12"/></>}
    <g stroke="#a63429" strokeWidth="1"><path d="M126 4v12m-3-4 3 4 3-4"/></g>
  </svg>
}
