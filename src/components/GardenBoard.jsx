import React,{useId} from 'react'
import {TileGlyph} from './GardenArt'
import {neighbors,patterns,tileInfo,tileKeys,wonderKeys} from '../lib/garden'

const diamond='0,-21.8 45.5,0 0,21.8 -45.5,0'
const positions=Array.from({length:25},(_,i)=>{
  const row=Math.floor(i/5),col=i%5
  return {i,row,col,x:(col-row)*46,y:(row+col)*22}
}).sort((a,b)=>a.y-b.y||a.x-b.x)
const point=i=>positions.find(p=>p.i===i)

export default function GardenBoard({game,selected,forecast,svgRef,guideCell=null,onHover,onCell,onDropTile}){
  const prefix=useId().replace(/[^a-zA-Z0-9]/g,'')+'-tile-'
  const playing=game.phase==='playing'
  const pickingMove=playing&&game.pendingMove&&game.moveFrom===null
  const placingMove=playing&&game.pendingMove&&game.moveFrom!==null
  const refFor=type=>'#'+prefix+type
  const activeWonders=game.wonders||[]
  const wonderByAnchor=new Map(activeWonders.map(w=>[w.anchor,w]))
  const wonderCells=new Set(activeWonders.flatMap(w=>w.cells))
  const newWonderKinds=new Set((game.last?.newWonders||[]).map(w=>w.kind))

  const lastPt=game.last?point(game.last.index):null
  const lastEvents=game.last?.events||[]
  const comboLabel=lastEvents.length>0
    ?(game.last.newWonders?.length
      ?patterns[game.last.newWonders[0].kind]+' +'+(game.last.mood+game.last.structure)
      :patterns[lastEvents[0].kind]+(lastEvents.length>1?'等'+lastEvents.length+'景':'')+' +'+(game.last.mood+game.last.structure))
    :''

  return <div className="board-frame">
    <svg className="garden-board" ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="-248 -78 496 294" aria-label="五行五列园林棋盘" onPointerLeave={()=>onHover(null)}>
      <defs>{['base',...tileKeys,...wonderKeys].map(t=><g id={prefix+t} key={t}><TileGlyph type={t}/></g>)}</defs>
      {positions.map(({i,x,y})=>{
        const isWonder=wonderCells.has(i)
        const isMoveTarget=pickingMove&&game.board[i]&&game.board[i]!=='base'
        const isPicked=placingMove&&game.moveFrom===i
        return <g key={i} transform={`translate(${x} ${y})`}>
          {game.board[i]?<>
            <path d="M-45.5 0 0 21.8 45.5 0v2.4L0 24.2-45.5 2.4z" fill={isWonder?'#b89b79':'#c6c0ae'}/>
            <polygon points={diamond} fill={isWonder?'#ebe2cc':tileInfo(game.board[i]).kind==='古建'?'#e3ddca':'#dfe1ce'} stroke={isPicked?'#a63429':isWonder?'#a6342980':'#b7b6a1'} strokeWidth={isPicked?'1.2':isWonder?'.75':'.5'} strokeDasharray={isMoveTarget?'2.5 2':undefined}/>
          </>:
            <g data-ui="grid"><polygon points={diamond} fill="none" stroke="#918974" strokeWidth=".7" strokeDasharray="1.4 3" opacity=".72"/>
              <circle r="1.15" fill="#9e9989"/><circle cy="22" r="1.05" fill="#928974"/></g>}
        </g>
      })}
      <g aria-hidden="true" pointerEvents="none">{positions.flatMap(a=>{
        const t=game.board[a.i]
        if(!t)return []
        return neighbors(a.i).filter(i=>i>a.i&&game.board[i]).map(i=>{
          const u=game.board[i],b=point(i),water=t==='water'&&u==='water'
          const path=(t==='walk'||u==='walk')&&tileInfo(t).kind==='古建'&&tileInfo(u).kind==='古建'
          if(!water&&!path)return null
          const middle=(a.x+b.x)/2
          const route=`M${a.x} ${a.y}Q${middle} ${(a.y+b.y)/2+(water?5:0)} ${b.x} ${b.y}`
          return <g key={a.i+'-'+i} fill="none"><path d={route} stroke={water?'#adbbb0':'#c8c1af'} strokeWidth={water?9:5}/>
            <path d={route} stroke={water?'#cdd6ca':'#aea694'} strokeWidth=".65" strokeDasharray={water?'5 9':'1 4'}/></g>
        })
      })}</g>
      {forecast&&<g data-ui="preview" fill="none" stroke="#a63429" strokeWidth=".8" pointerEvents="none">
        <polygon transform={`translate(${point(forecast.index).x} ${point(forecast.index).y})`} points={diamond} fill="#a63429" fillOpacity=".055"/>
      </g>}
      <g aria-hidden="true">{positions.map(({i,x,y})=>{
        const type=game.board[i],ghost=forecast?.index===i&&!type
        const wonder=wonderByAnchor.get(i)
        const displayType=wonder?wonder.kind:type
        const animClass=wonder&&newWonderKinds.has(wonder.kind)?'wonder-reorg':game.last?.index===i?'new-piece':''
        return <g key={i} transform={`translate(${x} ${y})`} opacity={placingMove&&game.moveFrom===i?.48:1}>
          {displayType&&<use href={refFor(displayType)} className={animClass} onClick={()=>onCell(i,false)}/>}
          {ghost&&<use data-ui="ghost" href={refFor(placingMove?game.board[game.moveFrom]:selected)} opacity=".43" pointerEvents="none"/>}
        </g>
      })}</g>
      {/* The hit plane is above the tall roofs. Every cell remains reachable as the garden fills. */}
      {positions.map(({i,row,col,x,y})=>{
        const type=game.board[i]
        const name=(row+1)+'行'+(col+1)+'列 · '+(type?tileInfo(type).name:'空位')
        const activeTarget=playing?(pickingMove?(!!type&&type!=='base'):(!type||i===game.moveFrom)):!!type
        return <g key={i} className="plot" data-ui="targets" pointerEvents={type||playing?'auto':'none'} data-cell={i} data-occupied={type||undefined} role="button" tabIndex={activeTarget?0:-1} aria-label={name}
          transform={`translate(${x} ${y})`} onFocus={()=>onHover(i)} onBlur={()=>onHover(null)}
          onPointerEnter={e=>{if(e.pointerType!=='touch')onHover(i)}} onClick={e=>onCell(i,e.nativeEvent.pointerType==='touch')}
          onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onCell(i,false)}}}
          onDragOver={e=>{if(playing&&!game.pendingMove&&!type){e.preventDefault();e.dataTransfer.dropEffect='copy';onHover(i)}}}
          onDrop={e=>{e.preventDefault();if(!game.pendingMove)onDropTile(i,e.dataTransfer.getData('application/x-mozhu'))}}>
          <polygon data-ui="hit" points={diamond} fill="transparent"/>
        </g>
      })}
      {guideCell!==null&&<g data-ui="guide" transform={`translate(${point(guideCell).x} ${point(guideCell).y})`} pointerEvents="none">
        <polygon points={diamond} fill="#a6342915" stroke="#a63429" strokeWidth="1.3" strokeDasharray="4 2"/>
        <circle r="3" fill="#a63429"/></g>}
      {forecast&&<g data-ui="links" pointerEvents="none" stroke="#a63429" strokeWidth=".8" opacity=".82">
        {forecast.events.flatMap((e,j)=>e.cells.slice(1).map(i=>{
          const a=point(e.cells[0]),b=point(i)
          return <g key={j+'-'+i}><path d={`M${a.x} ${a.y-2}L${b.x} ${b.y-2}`} strokeDasharray="2 2"/>
            <circle cx={b.x} cy={b.y-2} r="1.6" fill="#a63429"/></g>
        }))}
      </g>}
      {game.last&&<g data-ui="ink" key={game.last.index+'-'+game.revision} transform={`translate(${point(game.last.index).x} ${point(game.last.index).y})`} pointerEvents="none">
        <ellipse className="garden-ripple" rx="31" ry="13" fill="none" stroke="#926353" strokeWidth=".8"/>
      </g>}
    </svg>
    {comboLabel&&lastPt&&<div key={'vfx-'+game.last.index+'-'+game.revision} className="floating-score" aria-hidden="true"
      style={{left:((lastPt.x+248)/496*100)+'%',top:Math.max(16,(lastPt.y-28+78)/294*100)+'%'}}>{comboLabel}</div>}
  </div>
}
