import React,{useReducer,useState} from 'react'
import GardenBoard from './GardenBoard'
import {TileArt} from './GardenArt'
import {createGame,gardenReducer,preview,tileInfo} from '../lib/garden'
import {sound} from '../lib/audio'

function practice(){
  const game=createGame(24)
  return {...game,hand:['rock','pavilion','water'],bag:game.bag.filter(t=>!['rock','pavilion','water'].includes(t))}
}

export default function GardenLesson({end}){
  const [game,dispatch]=useReducer(gardenReducer,null,practice)
  const [selected,choose]=useState(null),[hover,hoverAt]=useState(null),[armed,arm]=useState(false),[hint,setHint]=useState('')
  const done=game.turn===2,first=game.turn===0
  const tile=first?'pavilion':'water',name=tileInfo(tile).name,target=first?11:6
  const step=done?5:game.turn*2+(selected?2:1)
  const title=['择一座亭','为亭择址','引水入园','让亭和水相邻','临水听雨，成景了'][step-1]
  const text=[
    '下方是本手可选的三枚构件。先点「飞霜亭」，其余手牌会留到下一手。',
    '棋盘上的石座是全园起点。点朱砂标出的空位，把飞霜亭放在台基旁。',
    '亭已落定。现在点手牌中的「曲水」，试试两种构件相邻时会发生什么。',
    '将曲水放到朱砂空位。悬停可看得分，触屏轻点可预览，再点一次落定。只有共边的格子能连携。',
    '亭水相邻得 3 分，此时春雨再添 2 分。正式开卷后，先看两项名士委托，再决定每一手放哪里。'
  ][step-1]
  function pick(t){
    if(done)return
    if(t!==tile){setHint('本步请先择「'+name+'」。');return}
    choose(t);setHint('');arm(false);sound('paper')
  }
  function drop(i,t=selected,touch=false){
    if(done)return
    if(t!==tile||i!==target){setHint(t!==tile?'请先选择下方的「'+name+'」。':'请点带朱砂标记的空位。');return}
    if(touch&&!armed){arm(true);hoverAt(i);setHint('再点同一格，将'+name+'落定。');return}
    dispatch({type:'place',tile:t,index:i,id:game.id,revision:game.revision})
    choose(null);arm(false);hoverAt(null);setHint('');sound('wood')
  }
  const forecast=selected&&hover===target?preview(game,target,selected):null
  return <main className="lesson-page">
    <header className="lesson-header"><div><div className="edition"><span/>营造工坊 · 试笔卷</div><h1>两手学造园</h1></div>
      <button className="plain-link" onClick={end}>{done?'合上习卷':'跳过教程'}</button></header>
    <div className="lesson-layout">
      <section className="lesson-instructions" aria-live="polite"><p className="lesson-count">习作　{String(step).padStart(2,'0')} / 05</p>
        <h2>{title}</h2><p>{text}</p>{done?<><p>每局十六手，每四手换季。两次「执笔施墨」可用来添水、换牌或调整布局，末手落定后亲笔题匾。</p><button className="primary" onClick={end}>进入正式园局 →</button></>:<small>练习独立计分，正式园局另计十六手。</small>}
      </section>
      <div className="lesson-play"><GardenBoard game={game} selected={selected} forecast={forecast} guideCell={selected?target:null}
        onHover={hoverAt} onCell={(i,touch)=>drop(i,selected,touch)} onDropTile={(i,t)=>drop(i,t)}/>
        <p className="lesson-feedback" role="status">{hint||(done?'临水听雨 +3　·　春雨润泽 +2　＝　意境 +5':forecast?(first?'此处可落 · 落亭定址':'预估　临水听雨 +3　·　春雨润泽 +2'):selected?'点棋盘上的朱砂空位':'先从手牌选「'+name+'」')}</p>
        {!done&&<div className="hand" role="group" aria-label="练习手牌">{game.hand.map(t=><button className="hand-tile" key={t} aria-pressed={t===selected} data-recommended={t===tile||undefined}
          onClick={()=>pick(t)} draggable={t===tile} onDragStart={e=>{pick(t);e.dataTransfer.setData('application/x-mozhu',t)}}><TileArt type={t}/><span>{tileInfo(t).name}</span></button>)}</div>}
      </div>
    </div></main>
}
