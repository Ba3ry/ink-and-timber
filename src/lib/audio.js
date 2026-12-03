import {playGuzheng} from './guzheng.js'

let ctx, master, stopMusic, enabled=false
function context(){
  if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)return null
    ctx=new AC();master=ctx.createGain();master.gain.value=enabled?.14:0;master.connect(ctx.destination)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  return ctx
}
export function setMusic(on){
  if(on&&!document.hidden){
    if(!stopMusic&&context())stopMusic=playGuzheng(ctx)
  }else if(stopMusic){stopMusic();stopMusic=null}
}
export function setAudio(value){
  enabled=value
  if(value)context()
  if(master)master.gain.value=value?.14:0
}
export function sound(kind){
  if(!enabled||!ctx)return
  const t=ctx.currentTime
  if(kind==='paper'){
    const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*.085),ctx.sampleRate)
    const data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**2
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
    s.buffer=buf;f.type='bandpass';f.frequency.value=1600;g.gain.value=.24;s.connect(f).connect(g).connect(master);s.start();s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};return
  }
  const tones=kind==='final'?[196,392,588,784]:[185,322]
  tones.forEach((hz,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),dur=kind==='final'?2.7-i*.3:.17
    o.type='sine';o.frequency.setValueAtTime(hz,t);if(kind!=='final')o.frequency.exponentialRampToValueAtTime(hz*.65,t+dur)
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.65/(i+1),t+.007)
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur);o.onended=()=>{o.disconnect();g.disconnect()}
  })
}

// A short filtered noise envelope supplies the timber strain, ground tremor or wind.
export function trialSound(stage){
  if(!enabled||!ctx)return ()=>{}
  const duration=[2,1.5,2.35][stage],t=ctx.currentTime
  const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
  const channel=buf.getChannelData(0)
  for(let i=0;i<channel.length;i++){
    const beat=stage===1?.4+.6*Math.abs(Math.sin(i/ctx.sampleRate*25)):1
    channel[i]=(Math.random()*2-1)*beat
  }
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
  source.buffer=buf;filter.type=stage===2?'bandpass':'lowpass'
  filter.frequency.setValueAtTime([240,145,1400][stage],t)
  filter.frequency.exponentialRampToValueAtTime([100,85,650][stage],t+duration)
  level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime([.42,.68,.25][stage],t+.26)
  level.gain.exponentialRampToValueAtTime(.0001,t+duration)
  source.connect(filter).connect(level).connect(master);source.start(t)
  let ended=false
  source.onended=()=>{ended=true;source.disconnect();filter.disconnect();level.disconnect()}
  return ()=>{if(!ended)source.stop()}
}
