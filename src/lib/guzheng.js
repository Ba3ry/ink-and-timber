// An original pentatonic miniature. Each phrase occupies eight slow beats.
const phrases = [
  [[0,50,.48],[.5,69],[1.75,66],[2.5,64],[4,62],[6,57,.55]],
  [[0,54,.4],[.75,64],[1.75,66],[3,69],[4.5,71],[5.25,69],[6,66]],
  [[0,47,.52],[.75,62],[2,64],[3.5,66],[4.25,69],[4.47,71,.48],[4.68,74],[6.25,71]],
  [[0,57,.54],[1,69],[2.5,66],[3.25,64],[4,62],[6.5,57,.46]],
  [[0,50,.5],[1,66],[2,69],[3,74],[4.5,76],[5.5,74],[6.5,71]],
  [[0,54,.48],[.5,69],[1.25,71],[2.25,74],[3.75,71],[4.5,69],[5.5,66]],
  [[0,45,.54],[1,62],[1.23,64,.5],[1.46,66,.6],[1.69,69],[3.5,66],[5,64]],
  [[0,50,.55],[1,57,.6],[2.5,64],[3.5,62,.86],[5.5,50,.5]]
]
const beat = .76
const score = phrases.flatMap((phrase,i)=>phrase.map(([at,pitch,level= .78])=>({at:(i*8+at)*beat,pitch,level})))
const period = phrases.length*8*beat

// A short noise excitation travels around a damped digital string.
// The pick position creates a comb of quieter harmonics, as on a real pluck.
function stringSample(ctx,midi){
  const hz=440*2**((midi-69)/12)
  const length=Math.round(ctx.sampleRate/hz-.5)
  const ring=new Float32Array(length),noise=Float32Array.from(ring,()=>Math.random()*2-1)
  const pick=Math.max(1,Math.round(length*.19))
  for(let i=0;i<length;i++)ring[i]=(noise[i]-noise[(i+pick)%length])*.48
  const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*3.8),ctx.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0,j=0;i<samples.length;i++){
    const next=(j+1)%length
    samples[i]=ring[j]*Math.min(1,i/60)*Math.exp(-i/(ctx.sampleRate*1.25))
    ring[j]=.998*(.5*ring[j]+.5*ring[next])
    j=next
  }
  return buffer
}

export function playGuzheng(ctx){
  const bus=ctx.createGain(),echo=ctx.createDelay(.5),wet=ctx.createGain()
  bus.gain.setValueAtTime(0,ctx.currentTime)
  bus.gain.linearRampToValueAtTime(.38,ctx.currentTime+.25)
  echo.delayTime.value=.165;wet.gain.value=.18
  bus.connect(ctx.destination);bus.connect(echo).connect(wet).connect(ctx.destination)
  const samples=new Map(),voices=new Set()
  let start=ctx.currentTime+.09,index=0
  function schedule(){
    if(ctx.state!=='running')return
    while(start+score[index].at<ctx.currentTime+.32){
      const {at,pitch,level}=score[index],when=start+at
      if(when>=ctx.currentTime){
        if(!samples.has(pitch))samples.set(pitch,stringSample(ctx,pitch))
        const src=ctx.createBufferSource(),gain=ctx.createGain()
        src.buffer=samples.get(pitch);gain.gain.value=level
        if(index%7===3){src.detune.setValueAtTime(0,when+.12);src.detune.linearRampToValueAtTime(31,when+.32);src.detune.linearRampToValueAtTime(0,when+.62)}
        src.connect(gain).connect(bus);voices.add(src)
        src.onended=()=>{src.disconnect();gain.disconnect();voices.delete(src)}
        src.start(when)
      }
      if(++index===score.length){index=0;start+=period}
    }
  }
  schedule()
  const timer=setInterval(schedule,100)
  return ()=>{
    clearInterval(timer)
    bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(0,ctx.currentTime,.03)
    for(const voice of voices)voice.stop(ctx.currentTime+.14)
    setTimeout(()=>{bus.disconnect();echo.disconnect();wet.disconnect();samples.clear()},350)
  }
}
