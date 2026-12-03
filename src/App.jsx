import React,{useEffect,useReducer,useRef,useState} from 'react'
import {Icon,Seal} from './components/Icon'
import BrushPad from './components/BrushPad'
import GardenLesson from './components/GardenLesson'
import HomePaintings from './components/HomePaintings'
import GardenWorkshop from './components/GardenWorkshop'
import {TileArt} from './components/GardenArt'
import {createGame,currentSeason,gardenReducer,SEASON_INFO,SEASONS,tileInfo,tiles,WONDERS} from './lib/garden'
import {commissionGame,curateGarden} from './lib/gardenCurator'
import {setAudio,setMusic,sound} from './lib/audio'

const chapters=[
  {title:'布局成园',hand:'十六手营造',part:'择块 · 节气 · 奇观',art:'pavilion',text:'每手从三枚板块中任选其一落子。随回合流转春夏秋冬四时天时，拼出特定组合更可合体升级为高阶古建奇观。'},
  {title:'执笔施墨',hand:'方寸破局',part:'五法 · 四体',art:'water',text:'每局有两次施墨机会，任选「水、易、韵、移、时」五法其一，并可切换楷、行、草、篆四体运笔，触发不同书体增益。'},
  {title:'封卷题匾',hand:'一字园魂',part:'题款 · 藏画',art:'pine',text:'十六手毕，选定书体为园林亲书一字。凭本局布局、连携与园魂字题匾，留存你亲手营造的园林长卷。'}
]

function loadUnlockedWonders(){
  try{return JSON.parse(localStorage.getItem('mozhu.wonders')||'[]')}catch{return []}
}

function Modal({title,children,close}){
  const box=useRef(null),closeRef=useRef(close);closeRef.current=close
  useEffect(()=>{
    const old=document.activeElement,overflow=document.body.style.overflow;document.body.style.overflow='hidden';box.current.focus()
    const keys=e=>{
      if(e.key==='Escape')closeRef.current()
      if(e.key==='Tab'){
        const nodes=box.current.querySelectorAll('button:not(:disabled),input,a[href],select,[tabindex="0"]'),last=nodes[nodes.length-1],first=nodes[0]
        if(e.shiftKey&&(document.activeElement===first||document.activeElement===box.current)){e.preventDefault();last?.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
      }
    }
    document.addEventListener('keydown',keys)
    return ()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',keys);old?.focus?.()}
  },[])
  return <div className="scrim" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section ref={box} tabIndex="-1" className="modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="icon-btn" onClick={close} aria-label="关闭"><Icon name="close"/></button></header>{children}</section></div>
}

function Header({page,go,muted,toggle,music,toggleMusic,settings}){
  return <header className="mast">
    <svg className="print-filters" aria-hidden="true" focusable="false" width="0" height="0">
      <defs>
        <filter id="study-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".42 0 0 0 .10  0 .40 0 0 .09  0 0 .37 0 .075  -1.65 0 0 1.60 0"/>
        </filter>
        <filter id="ink-edge" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" seed="2" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    </svg>
    <div className="mast-inner"><button className="brand" onClick={()=>go('cover')} aria-label="墨筑序厅"><img src="/seal.svg" alt=""/><b>墨筑</b><i/><span>古建营造手记</span></button>
    <nav aria-label="主导航">{[['cover','序厅'],['work','营造工坊'],['guide','构件图鉴']].map(([id,label])=><button key={id} className={page===id?'current':''} onClick={()=>go(id)}>{label}</button>)}</nav>
    <div className="mast-tools"><button className="music-switch" aria-pressed={music} aria-label={music?'暂停古筝配乐':'播放古筝配乐'} title={music?'暂停古筝配乐':'播放古筝配乐'} onClick={toggleMusic}><span aria-hidden="true">♫</span><span>古筝</span></button><button className="icon-btn" aria-label={muted?'开启音效':'关闭音效'} title={muted?'开启音效':'关闭音效'} onClick={toggle}><Icon name={muted?'mute':'sound'} size={20}/></button><i/><button className="icon-btn" aria-label="设置与 AI 配置" title="设置与 AI 配置" onClick={settings}><Icon name="settings" size={20}/></button></div></div></header>
}

function Cover({enter,progress,choose}){
  return <main className="cover">
    <section className="landscape">
      <HomePaintings/>
      <span className="vfx-watermark cover-watermark" aria-hidden="true">墨</span>
      <div className="mist"/><div className="falling">{[0,1,2].map(i=><i key={i} style={{'--i':i}}/>)}</div>
      <div className="hero-content">
        <div className="edition"><span/>文脉新生 · 交互艺术手卷</div>
        <div className="title-composition">
          <h1>墨筑</h1><Seal>营造</Seal>
        </div>
        <h2 className="hero-motto">以字为骨<span>，</span>以墨成筑。</h2><p className="hero-intro">十六手落子，经营一座宋园。<br/>借松风与曲水，写成自己的山林。</p>
        <button className="primary enter" onClick={enter}><Icon name="brush" size={20}/>{progress?'续卷造园':'启卷造园'}<span className="button-end" aria-hidden="true"/></button>
      </div>

    </section>
    <section className="acts-section" aria-labelledby="acts-title">
      <div className="section-heading"><h2 id="acts-title">造园次第</h2><span className="heading-rule"/></div>
      <ol className="act-index">{chapters.map((a,i)=><li key={a.title}>
        <button className="act-entry" onClick={()=>choose(i)}>
          <span className="folio" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
          <div className="act-copy"><p className="act-kicker">{a.hand}</p><h3>{a.title}</h3><p className="act-material">{a.part}</p></div>
          <TileArt className="chapter-art" type={a.art}/>
        </button>
      </li>)}</ol>
    </section>
  </main>
}

function Settings({config,save,close}){
  const [form,setForm]=useState(config),[error,setError]=useState('')
  function apply(e){e.preventDefault();try{const url=new URL(form.base);if(url.protocol!=='https:'&&!(['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&url.protocol==='http:'))throw Error();if(url.search||url.hash||url.username||url.password)throw Error();if(!form.model.trim())throw Error();save({...form,key:form.key.trim(),base:form.base.trim(),model:form.model.trim()});close()}catch{setError('请填写有效的 HTTPS 接口地址（或本机地址）与模型名。')}}
  return <Modal title="委托与题款设置" close={close}><form onSubmit={apply}><p className="muted">留空密钥即可离线造园。配置后，新局会向该接口请求名士委托，封卷时发送布局、园魂字与笔迹统计。密钥仅在本页内存中使用。</p>
    {[['base','接口地址（Base URL）','url'],['model','模型名称','text'],['key','接口密钥（API Key）','password']].map(([key,label,type])=><label className="field" key={key}>{label}<input type={type} value={form[key]} required={key!=='key'} autoComplete="off" placeholder={key==='key'?'可留空，仅在本次页面中使用':''} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}
    {error&&<p role="alert">{error}</p>}<button className="primary wide" type="submit">保存设置</button></form></Modal>
}

function Guide({select,unlockedWonders}){
  const [id,setId]=useState('pavilion')
  const item=tiles[id]||WONDERS[id]
  const isWonder=Boolean(WONDERS[id])
  const unlocked=unlockedWonders.includes(id)
  return <main className="gallery shell">
    <header className="page-heading"><div className="edition"><span/>宋园 · 营造图录</div><h1>构件图鉴</h1></header>
    <div className="exhibit"><nav className="object-index" aria-label="园林板块索引">
      {Object.entries(tiles).map(([key,t],i)=><button key={key} aria-current={id===key?'true':undefined} onClick={()=>setId(key)}>
        <em>{String(i+1).padStart(2,'0')}</em><span>{t.name}</span></button>)}
      <div className="guide-divider">奇观合体</div>
      {Object.entries(WONDERS).map(([key,w],i)=>{
        const lit=unlockedWonders.includes(key)
        return <button key={key} className={lit?'':'wonder-locked'} aria-current={id===key?'true':undefined} onClick={()=>setId(key)}>
          <em>{String(i+Object.keys(tiles).length+1).padStart(2,'0')}</em><span>{w.name}</span><small className="wonder-status">{lit?'已成':'未成'}</small></button>
      })}
      </nav>
      <section className="manuscript" key={id}><figure className="study-plate"><TileArt type={id}/>
        <span className="callout"><i/>{item.term}</span><figcaption><span>{item.kind} · {isWonder?(unlocked?'已点亮奇观':'待筑奇观'):'园林板块'}</span><button onClick={()=>select(id)}><Icon name="book" size={16}/>展读板块</button></figcaption></figure>
        <div className="marginalia"><h2>{item.name}</h2><div className="notes"><div><h3>园林意匠</h3><p>{item.note}</p></div><div><h3>{isWonder?'合体法度':'营造法度'}</h3><p>{item.rule}</p></div></div></div>
      </section></div></main>
}

const spells={
  水:'自选空格，点化曲水。此枚板块不消耗回合。',
  易:'洗去现有手牌，换取三枚不同的新板块。',
  韵:'下一枚落子的所有意境连携得分加倍。',
  移:'挪动棋盘上已放置的任意 1 枚板块至其他空位（不耗回合）。',
  时:'强行切换当前天时节气为指定季节，持续四手。'
}

function InkRitual({game,onCast,onSign,ritual,busy}){
  const [spell,setSpell]=useState('水'),[soul,setSoul]=useState('静'),[brushStyle,setBrushStyle]=useState('kai')
  const curSeason=currentSeason(game)||'spring'
  const [targetSeason,setTargetSeason]=useState(SEASONS[(SEASONS.indexOf(curSeason)+1)%4])
  const char=ritual?soul.trim():spell
  const hasMovable=game.board.some(t=>t&&t!=='base')
  return <div className="ritual-body">
    {ritual?<><p>十六手已毕。选定书体与园魂字，在纸上亲书落款。</p>
      <label className="soul-label">园魂字<input aria-label="园魂字" value={soul} disabled={busy} onChange={e=>setSoul(e.target.value)} maxLength="4"/></label>
      {!/^\p{Script=Han}$/u.test(char)&&<small role="status">请填入一个汉字。</small>}</>:
      <><div className="spell-list" role="group" aria-label="墨韵神通">{Object.keys(spells).map(s=><button key={s} aria-pressed={s===spell} disabled={(s==='韵'&&game.double)||(s==='移'&&!hasMovable)} title={s==='移'&&!hasMovable?'棋盘尚无已落板块可移':undefined} onClick={()=>setSpell(s)}>{s}</button>)}</div>
      <p>{spells[spell]}{spell==='移'&&!hasMovable?'（当前棋盘尚无板块可移）':''}</p>
      {spell==='时'&&<div className="season-picker" role="group" aria-label="指定节气">
        {SEASONS.map(s=><button key={s} type="button" aria-pressed={targetSeason===s} onClick={()=>setTargetSeason(s)}>{SEASON_INFO[s].label}</button>)}
      </div>}</>}
    <BrushPad key={char} char={char} ritual={ritual} locked={busy} brushStyle={brushStyle} onStyleChange={setBrushStyle}
      onComplete={ritual?onSign:stats=>onCast(spell,targetSeason,stats)}/>
  </div>
}

export default function App(){
  const [page,setPage]=useState('cover'),[modal,setModal]=useState(null),[muted,setMuted]=useState(true)
  const [game,dispatch]=useReducer(gardenReducer,null),[busy,setBusy]=useState(false)
  const [config,setConfig]=useState({base:'https://api.openai.com/v1',model:'gpt-4o-mini',key:''})
  const [unlockedWonders,setUnlockedWonders]=useState(loadUnlockedWonders)
  const signing=useRef(false)
  const [lesson,setLesson]=useState(false),[music,setMusicState]=useState(false)
  const musicStarted=useRef(false),musicActive=useRef(false)
  function switchMusic(on){
    musicStarted.current=true;musicActive.current=on;setMusicState(on);setMusic(on)
    try{localStorage.setItem('mozhu.music',on?'on':'off')}catch{}
  }
  function endLesson(){
    setLesson(false)
    try{localStorage.setItem('mozhu.lesson.v1','read')}catch{}
    window.scrollTo({top:0,behavior:'instant'})
  }
  useEffect(()=>{
    const sync=()=>setMusic(musicActive.current&&!document.hidden)
    document.addEventListener('visibilitychange',sync)
    return ()=>{document.removeEventListener('visibilitychange',sync);setMusic(false)}
  },[])

  useEffect(()=>{
    const gameWonders=game?.unlockedWonders||[]
    if(!gameWonders.length)return
    setUnlockedWonders(prev=>{
      const merged=Array.from(new Set([...prev,...gameWonders]))
      if(merged.length===prev.length)return prev
      try{localStorage.setItem('mozhu.wonders',JSON.stringify(merged))}catch{}
      return merged
    })
  },[game?.unlockedWonders])

  function start(){
    const seed=crypto.getRandomValues(new Uint32Array(1))[0]
    const next=createGame(seed,!!config.key)
    dispatch({type:'start',game:next})
    if(config.key)commissionGame(next,config).then(result=>dispatch({type:'goals',id:next.id,...result}))
  }
  function go(next){
    if(next==='work'){
      if(!musicStarted.current){let play=true;try{play=localStorage.getItem('mozhu.music')!=='off'}catch{}switchMusic(play)}
      if(!game){
        start()
        let show=true;try{show=localStorage.getItem('mozhu.lesson.v1')!=='read'}catch{}
        setLesson(show)
      }
    }
    setPage(next);setModal(null);window.scrollTo({top:0,behavior:'instant'})
  }
  function close(){if(!signing.current)setModal(null)}
  function cast(spell,season,stats){
    dispatch({type:'spell',spell,season,brushStyle:stats?.brushStyle||'kai',stats,id:game.id,revision:game.revision});sound('wood');setModal(null)
  }
  async function sign(signature){
    if(signing.current||game.phase!=='signing')return
    signing.current=true;setBusy(true)
    try{
      const weighted=signature?.brushStyle==='zhuan'?{...game,archaicWeight:(game.archaicWeight||0)+2}:game
      const poem=await curateGarden(weighted,signature,config)
      dispatch({type:'finish',id:game.id,signature,poem});setModal(null);sound('final')
    }finally{signing.current=false;setBusy(false)}
  }
  return <><Header page={page} go={go} muted={muted} music={music} toggleMusic={()=>switchMusic(!music)} toggle={()=>{setAudio(muted);if(muted)sound('wood');setMuted(!muted)}} settings={()=>setModal({type:'settings'})}/>
    {page==='cover'?<Cover enter={()=>go('work')} progress={!!game} choose={i=>setModal({type:'chapter',i})}/>:
      page==='guide'?<Guide select={tile=>setModal({type:'tile',tile})} unlockedWonders={unlockedWonders}/>:lesson?<GardenLesson end={endLesson}/>:game&&<GardenWorkshop onTutorial={()=>{setLesson(true);window.scrollTo({top:0,behavior:'instant'})}} key={game.id} game={game} dispatch={dispatch} open={setModal}/>}
    <footer><div><Seal outline archaic={game?.archaicSeal}>文脉</Seal><span>文脉新生</span><i/>以 AI 为笔，续写千年文脉</div><button onClick={()=>setModal({type:'help'})}><Icon name="book" size={16}/>游玩指南</button></footer>
    {modal?.type==='settings'&&<Settings config={config} save={setConfig} close={close}/>}
    {modal?.type==='chapter'&&<Modal title={chapters[modal.i].title} close={close}><TileArt className="leaf-study" type={chapters[modal.i].art}/><p>{chapters[modal.i].text}</p><button className="primary wide" onClick={()=>go('work')}>{game?'返回园中':'启卷造园'}</button></Modal>}
    {modal?.type==='tile'&&<Modal title={tileInfo(modal.tile).name} close={close}><TileArt type={modal.tile} className="leaf-study"/>
      <div className="object-detail"><small>{tileInfo(modal.tile).term}</small><p>{tileInfo(modal.tile).note}</p><small>{WONDERS[modal.tile]?'合体法度':'营造法度'}</small><p>{tileInfo(modal.tile).rule}</p></div></Modal>}
    {(modal?.type==='spell'||modal?.type==='seal')&&<Modal title={modal.type==='seal'?'封卷题匾':'执笔施墨 · 余'+game.charges+'印'} close={close}>
      <InkRitual game={game} ritual={modal.type==='seal'} onCast={cast} onSign={sign} busy={busy}/></Modal>}
    {modal?.type==='restart'&&<Modal title="另辟一园" close={close}><p>请先藏好本卷。新局将重新发牌，并收到两项名士委托。</p><div className="pad-actions"><button onClick={close}>留在此园</button><button className="primary" onClick={()=>{start();setModal(null)}}>新开一局</button></div></Modal>}
    {modal?.type==='help'&&<Modal title="游玩指南" close={close}><ol className="help">{chapters.map(item=><li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ol>
      <p>桌面可拖放，或选牌后点击落子。触屏轻点空位预览，再点一次确认。朱砂线提示四邻连携，点已成板块可读批注。</p>
      <p>每 4 回合天时按春雨、夏风、秋月、冬雪轮转；拼出特定组合可合体升级为水榭画舫、云中重阁、曲水竹林奇观并点亮图鉴。</p>
      <button className="primary wide" onClick={()=>{go('work');setLesson(true)}}>跟着落两手 →</button></Modal>}
  </>
}
