import React,{useRef,useState} from 'react'
import {currentSeason,goalLabel,goalProgress,patterns,preview,ROUNDS,SEASON_INFO,summarize,tileInfo} from '../lib/garden'
import {sound} from '../lib/audio'
import {exportGarden} from '../lib/gardenScroll'
import {Icon,Seal} from './Icon'
import GardenBoard from './GardenBoard'
import {TileArt} from './GardenArt'

export default function GardenWorkshop({game,dispatch,open,onTutorial}){
  const [chosen,choose]=useState(null),[hover,hoverAt]=useState(null),[armed,arm]=useState(null)
  const [saved,setSaved]=useState(''),svgRef=useRef(null)
  const {phase,hand}=game,playing=phase==='playing',finished=phase==='finished'
  const selected=game.pendingWater?'water':hand.includes(chosen)?chosen:hand[0]
  const season=currentSeason(game)||'spring'
  const seasonInfo=SEASON_INFO[season]

  let forecast=null
  if(playing&&hover!==null){
    if(game.pendingMove&&game.moveFrom!==null&&!game.board[hover]){
      const vacated=game.board.slice();vacated[game.moveFrom]=null
      forecast=preview(game,hover,game.board[game.moveFrom],vacated)
    }else if(!game.pendingMove){
      forecast=preview(game,hover,selected)
    }
  }

  const send=action=>dispatch({...action,id:game.id,revision:game.revision})
  function place(i,type){
    if(!playing||game.pendingMove||!preview(game,i,type)||(!game.pendingWater&&!hand.includes(type)))return
    const isFinalRound=!game.pendingWater&&!game.freePlay&&game.turn===ROUNDS-1
    send({type:'place',index:i,tile:type})
    choose(null);hoverAt(null);arm(null);sound('wood')
    if(isFinalRound){sound('final');open({type:'seal'})}
  }
  function cell(i,touch){
    if(playing&&game.pendingMove){
      if(game.moveFrom===null){
        if(game.board[i]&&game.board[i]!=='base'){send({type:'pickMove',index:i});sound('paper');hoverAt(null)}
        return
      }
      if(i===game.moveFrom){send({type:'pickMove',index:i});arm(null);hoverAt(null);return}
      if(!game.board[i]){
        if(touch&&armed!==i){arm(i);hoverAt(i);return}
        send({type:'placeMove',index:i});arm(null);hoverAt(null);sound('wood')
      }
      return
    }
    if(game.board[i]){open({type:'tile',tile:game.board[i]});return}
    if(!playing)return
    if(touch&&armed!==i){arm(i);hoverAt(i);return}
    place(i,selected)
  }
  const summary=summarize(game)
  async function download(){
    if(saved==='合卷中…')return
    setSaved('合卷中…')
    try{await exportGarden(svgRef.current,game);setSaved('已下载高清长卷')}catch{setSaved('藏画未成，请重试')}
  }
  return <main className="garden-work">
    <span className="vfx-watermark scroll-watermark" aria-hidden="true">筑</span>
    <header className="garden-heading"><div className="edition"><span/>水墨板块营造</div><h1>{finished?game.poem.title:'营造工坊'}</h1><button className="lesson-replay plain-link" onClick={onTutorial}><Icon name="book" size={15}/>实玩教程</button></header>
    <div className="garden-table">
      <aside className="patron-notes" aria-label="本局名士委托">
        <div className="score-strip"><div><small>意境</small><strong>{game.mood}</strong></div><div><small>结构</small><strong>{game.structure}</strong></div>
          <div><small>回合</small><strong>{Math.min(ROUNDS,game.turn+(playing?1:0))}<em> / 16</em></strong></div></div>
        <h2>名士委托</h2>
        {game.goals.map(g=>{const value=goalProgress(game,g),met=value>=g.target
          return <div className={'patron-goal'+(met?' met':'')} key={g.metric}>
            <div><span>{g.patron}</span><small>{met?'已成':Math.min(g.target,value)+' / '+g.target}</small></div><p>{goalLabel(g)}</p>
          </div>})}
        <small className="commission-source">{phase==='commissioning'?'正在拟笺…':game.source}</small>
        {phase==='commissioning'&&<button className="plain-link" onClick={()=>send({type:'goals',source:'离线委托'})}>采用离线委托</button>}
      </aside>
      <div className="map-sheet">
        <div className={'season-particles season-'+season} aria-hidden="true">
          {Array.from({length:10},(_,k)=><i key={k} style={{'--i':k}}/>)}
        </div>
        <div className="season-float" aria-label={'当前天时：'+seasonInfo.vertical+'，'+seasonInfo.hint}>
          <span className="season-name">{seasonInfo.vertical}</span>
          <small className="season-effect">{seasonInfo.hint}</small>
        </div>
        <GardenBoard game={game} selected={selected} forecast={forecast} svgRef={svgRef} onHover={hoverAt} onCell={cell}
          onDropTile={(i,t)=>{if(hand.includes(t)&&!game.pendingWater&&!game.pendingMove)place(i,t)}}/>
      </div>
      <aside className="seal-tools">
        {playing?<>
          <button className={'spell-stamp'+(game.archaicSeal?' archaic':'')} disabled={!game.charges||game.pendingWater||game.pendingMove} onClick={()=>open({type:'spell'})}><span>执笔</span><span>施墨</span></button>
          <small>余 {['零','一','二'][game.charges]} 印</small>
          {game.double&&<p>下手意境连携 ×2</p>}
          {game.freePlay&&<p>狂草破局 · 免回合</p>}
          {game.turnMoodBonus>0&&<p>本回合连携 +{game.turnMoodBonus}</p>}
          {game.pendingWater&&<button className="plain-link" onClick={()=>send({type:'cancelWater'})}>收回水墨</button>}
          {game.pendingMove&&<button className="plain-link" onClick={()=>send({type:'cancelMove'})}>收回挪移</button>}
        </>:
          finished?<><Seal archaic={game.archaicSeal}>{game.poem.grade}</Seal><span className="garden-plaque">{game.poem.plaque}</span></>:<span className="garden-plaque">待题园名</span>}
      </aside>
    </div>
    {playing?<section className="hand-area">
      <div className="move-report" aria-live="polite">{forecast?<><span>落子预估{forecast.events.length>1?' · 合计 +'+(forecast.mood+forecast.structure):''}</span>{forecast.events.length?forecast.events.map((e,j)=><b key={j}>{patterns[e.kind]} +{e.points}</b>):'此处可落，无相邻连携'}</>:
        game.pendingMove?(game.moveFrom===null?'点选棋盘上已置的板块（台基除外），挪往新址':'已择「'+tileInfo(game.board[game.moveFrom]).name+'」，再点选空位落定 · 本手不耗回合'):
        game.pendingWater?'点选空位，点化曲水 · 本手不耗回合':
        game.spellFeedback?<b>{game.spellFeedback}</b>:
        game.last?<><span>上手 · {tileInfo(game.last.type).name}</span>{game.last.events.length?game.last.events.map((e,j)=><b key={j}>{patterns[e.kind]} +{e.points}{e.kind==='alone'?' · 落阁宜邻亭廊':''}</b>):'已入园'}</>:'择一枚手牌，落于空位。相邻四方，可成连携。'}</div>
      <div className="hand" role="group" aria-label="三枚营造手牌">{hand.map(type=><button key={type} className="hand-tile" aria-pressed={!game.pendingWater&&!game.pendingMove&&type===selected} disabled={game.pendingWater||game.pendingMove} draggable={!game.pendingWater&&!game.pendingMove}
        onClick={()=>{choose(type);arm(null);hoverAt(null)}} onDragStart={e=>{choose(type);e.dataTransfer.setData('application/x-mozhu',type);e.dataTransfer.effectAllowed='copy'}} onDragEnd={()=>hoverAt(null)}>
        <TileArt type={type}/><span>{tileInfo(type).name}</span></button>)}</div>
      <p className="hand-note">{game.pendingMove?'借墨移山，重塑园林格局。':game.pendingWater?'临池一点，曲水自生。':tileInfo(selected).rule}</p>
      <small className="touch-tip">轻点空位预览，再点一次落子。</small>
    </section>:phase==='signing'?<div className="end-leaf"><button className="primary" onClick={()=>open({type:'seal'})}><Icon name="brush" size={17}/>封卷题匾</button></div>:
      finished?<section className="end-leaf final-inscription"><img src={game.signature.image} alt={'亲笔园魂字「'+game.signature.char+'」'}/>
        <div><h2>{game.poem.upper}<br/>{game.poem.lower}</h2><p>{game.poem.review}</p><small>{game.poem.source} · 委托达成 {summary.met} / 2{game.archaicSeal?' · 古篆金石印':''}</small></div>
        <div className="collect-actions"><button className="primary" disabled={saved==='合卷中…'} onClick={download}><Icon name="download" size={17}/>一键藏画</button>
          <small role="status">{saved||'3000 × 1800 PNG'}</small><button className="plain-link" onClick={()=>open({type:'restart'})}>另辟一园</button></div></section>:null}
  </main>
}
