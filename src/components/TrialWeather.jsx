import React from 'react'

// All effects use the pavilion's viewBox, so loads, dust and runoff stay attached on resize.
export default function TrialWeather({trial, feet, eaves}){
  const {stage,passed}=trial.verdict
  const throwDistance=39+trial.entry.spirit*.32
  const rainPath='M0 0q'+(throwDistance*.46)+' -7 '+throwDistance+' 58'
  if(stage===0){
    return <g aria-hidden="true" pointerEvents="none">
      <g className="test-weight" fill="#776c55" stroke="#645d4d" strokeWidth="1.5">
        <path d="m142 221 216 28 98-50-216-28z" fill="none"/>
        <path d="m142 221 111-64 105 92m-218-27 217 28 0 6-217-28zM240 171l111-63 105 91m-203-42 98-49" fill="none"/>
        {[0,1,2,3,4].map(i=><path key={i} d={`M${160+i*40} ${221+i*5}l98-50`} />)}
      </g>
      {!passed&&feet.map(([x,y],k)=><g key={k} transform={`translate(${x} ${y-50})`}>
        {Array.from({length:16},(_,i)=><circle className="test-fleck" key={i} r={1+i%3*.65} fill="#4a4843" stroke="none" style={{'--dx':(i%2?1:-1)*(10+i*2)+'px','--dy':(12+i*3)+'px','--delay':(1.45+i*.028)+'s'}}/>)}
      </g>)}
    </g>
  }
  if(stage===1)return <g className="ground-trace" aria-hidden="true" fill="none" stroke="#756e5c" strokeWidth="1">
    <path d="m121 386 40 4 13-3 22 6m172 15 40-6 15 1 28-6m-314 13 32 3 18-2"/>
  </g>
  return <g aria-hidden="true" className="wind-rain" pointerEvents="none" fill="none" stroke="#58666a">
    <g className="fine-rain">{Array.from({length:52},(_,i)=>{
      const x=(i*137)%610,y=(i*83)%365
      return <path key={i} d={`M${x} ${y}l-9 19`} style={{'--delay':-(i%13)*.087+'s','--fall':(.52+i%4*.07)+'s'}}/>
    })}</g>
    {eaves.map(([x,y],index)=>{
      const sign=index===0?-1:1
      return <g key={index} transform={`translate(${x} ${y}) scale(${sign} 1)`}>
        {passed?<g className="runoff"><path d={rainPath} strokeWidth=".7"/>
          {Array.from({length:6},(_,i)=><circle key={i} r="1.55" fill="#506064" stroke="none">
            <animateMotion path={rainPath} dur=".69s" begin={(-i*.117)+'s'} repeatCount="indefinite"/>
          </circle>)}</g>:<g className="pooled-water"><ellipse cx="-6" cy="2.5" rx="12" ry="3.2" fill="#7c8c89" fillOpacity=".6"/>
            <path d="M1 3q2 8 0 13m-.5 5v3" strokeWidth="1.4"/></g>}
      </g>
    })}
  </g>
}
