import {summarize} from './garden.js'
const imageFrom=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src})
function vertical(ctx,text,x,y,size,step=size*1.32,family='"FahuaKai","Songti SC",serif'){
  ctx.textAlign='center';ctx.font=size+'px '+family
  Array.from(text).forEach((ch,i)=>ctx.fillText(ch,x,y+i*step))
}
export async function exportGarden(svg,game){
  const {poem,signature}=game
  const canvas=document.createElement('canvas');canvas.width=3000;canvas.height=1800
  const c=canvas.getContext('2d');c.fillStyle='#f4efe6';c.fillRect(0,0,3000,1800)
  for(let i=0;i<50000;i++){
    c.fillStyle=i%2?'#765b4209':'#ffffff42';c.fillRect(Math.random()*3000,Math.random()*1800,1+Math.random()*4,1.2)
  }
  const copy=svg.cloneNode(true)
  copy.querySelectorAll('[data-ui]').forEach(el=>el.remove())
  copy.setAttribute('width','2250');copy.setAttribute('height','1334')
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}))
  try{c.drawImage(await imageFrom(url),365,40,2250,1334)}finally{URL.revokeObjectURL(url)}
  c.fillStyle='#24231f';vertical(c,poem.title,2710,185,87,107,'"HongleiXing","Songti SC",serif')
  c.fillStyle='#6e695e';vertical(c,'墨筑园林营造手卷',2850,155,31,42,'"FahuaKai","Songti SC",serif')
  vertical(c,poem.upper,258,205,44,70,'"YunyouPoetry","FahuaKai","Kaiti SC",serif');vertical(c,poem.lower,150,264,44,70,'"YunyouPoetry","FahuaKai","Kaiti SC",serif')
  c.fillStyle='#a63429';c.fillRect(2657,1050,110,112)
  if(game.archaicSeal){
    c.strokeStyle='#f4efe6';c.lineWidth=3;c.strokeRect(2664,1057,96,98)
    c.strokeStyle='#a63429';c.lineWidth=2;c.strokeRect(2651,1044,122,124)
  }
  c.fillStyle='#f7ecdb'
  vertical(c,poem.grade.slice(2),2686,1095,37,43,'"ChongxiSeal","Songti SC",serif');vertical(c,poem.grade.slice(0,2),2738,1095,37,43,'"ChongxiSeal","Songti SC",serif')
  c.strokeStyle='#b7ac9d';c.lineWidth=1;c.beginPath();c.moveTo(150,1390);c.lineTo(2850,1390);c.stroke()
  c.drawImage(await imageFrom(signature.image),150,1432,240,240)
  c.fillStyle='#655c4d';c.textAlign='center';c.font='26px "ChongxiSeal","FahuaKai",serif';c.fillText('园魂手迹 · '+signature.char,270,1712)
  c.textAlign='left';c.fillStyle='#30332c';c.font='45px "YunyouPoetry","FahuaKai","Kaiti SC",serif';c.fillText(poem.plaque,505,1480)
  c.fillStyle='#56534b';c.font='33px "FahuaKai","Songti SC",serif'
  let x=505,y=1550
  for(const ch of poem.review){const w=c.measureText(ch).width;if(x+w>2810){x=505;y+=55}c.fillText(ch,x,y);x+=w}
  c.font='25px "FahuaKai","Songti SC",serif';const s=summarize(game)
  c.fillText('意境 '+game.mood+'　结构 '+game.structure+'　名士委托 '+s.met+' / 2　　'+poem.source,505,1712)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw Error('合卷失败')
  const file=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=file;a.download='墨筑·'+poem.title+'·园林长卷.png';document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(file),60000)
}
