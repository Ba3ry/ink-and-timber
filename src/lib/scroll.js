function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src})}
function vertical(ctx,text,x,y,size,gap=size*1.28){
  ctx.font=size+'px "Songti SC","Noto Serif SC",serif';ctx.textAlign='center'
  Array.from(text).forEach((char,i)=>ctx.fillText(char,x,y+i*gap))
}
export async function saveScroll(svg,records,poem){
  const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=1500
  const c=canvas.getContext('2d');c.fillStyle='#f4efe6';c.fillRect(0,0,2400,1500)
  for(let i=0;i<45000;i++){c.fillStyle=i%2?'rgba(116,91,66,.048)':'rgba(255,255,255,.25)';c.fillRect(Math.random()*2400,Math.random()*1500,1+Math.random()*4,1.3)}
  // The cover's unbuilt shoreline gives the finished timber drawing a distant landscape.
  const hills=await loadImage('/art/feishuang.webp')
  const wash=document.createElement('canvas');wash.width=1800;wash.height=1010
  const wc=wash.getContext('2d')
  wc.drawImage(hills,0,0,Math.floor(hills.width*.325),hills.height,0,0,wash.width,wash.height)
  wc.globalCompositeOperation='destination-in'
  const edges=wc.createLinearGradient(0,0,wash.width,0)
  edges.addColorStop(0,'transparent');edges.addColorStop(.22,'black');edges.addColorStop(.79,'black');edges.addColorStop(1,'transparent')
  wc.fillStyle=edges;wc.fillRect(0,0,wash.width,wash.height)
  const mist=wc.createLinearGradient(0,0,0,wash.height)
  mist.addColorStop(0,'transparent');mist.addColorStop(.18,'black');mist.addColorStop(.82,'black');mist.addColorStop(1,'transparent')
  wc.fillStyle=mist;wc.fillRect(0,0,wash.width,wash.height)
  c.save();c.globalAlpha=.44;c.drawImage(wash,300,120);c.restore()
  c.strokeStyle='#aaa398';c.lineWidth=1.6;c.strokeRect(55,55,2290,1390)
  const copy=svg.cloneNode(true);copy.querySelector('[data-hotspots]')?.remove()
  copy.setAttribute('width','1560');copy.setAttribute('height','1183')
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}))
  try{const art=await loadImage(url);c.drawImage(art,510,45,1380,1046)}finally{URL.revokeObjectURL(url)}
  c.fillStyle='#24231f';vertical(c,poem.title,2130,220,100,145)
  c.fillStyle='#645d50';vertical(c,'飞霜亭营造手卷',2260,190,34,53)
  vertical(c,poem.upper,280,200,43,71);vertical(c,poem.lower,185,245,43,71)
  c.fillStyle='#a63429';c.fillRect(2093,617,76,84);c.strokeStyle='#f4efe6';c.strokeRect(2098,622,66,74);c.fillStyle='#fff5df';vertical(c,'墨筑',2132,649,28,32)
  c.strokeStyle='#bcb4a6';c.beginPath();c.moveTo(122,1155);c.lineTo(2278,1155);c.stroke()
  const images=await Promise.all(records.map(r=>loadImage(r.image)))
  for(let j=0;j<images.length;j++){
    const x=125+j*192
    c.drawImage(images[j],x,1182,158,158)
    c.fillStyle='#655e54';c.font='24px serif';c.textAlign='center'
    c.fillText(['楷书之骨','隶楷之衡','行书之韵'][j],x+79,1381)
    const grade=records[j].verdict?.grade
    if(grade){
      c.save();c.translate(x+153,1319);c.rotate(-.045)
      c.strokeStyle='#a63429';c.fillStyle='#a63429';c.lineWidth=1.5
      c.strokeRect(-11,-19,22,39);vertical(c,grade,0,-3,16,17);c.restore()
    }
  }
  c.fillStyle='#514a40';c.textAlign='left';c.font='33px "Songti SC",serif'
  let x=822,y=1235
  for(const ch of poem.review){if(x>2210){x=822;y+=54}c.fillText(ch,x,y);x+=c.measureText(ch).width}
  c.font='24px serif';c.fillStyle='#796c5b';c.fillText('文脉新生　·　以字为骨，以墨成筑',822,1388)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw Error('无法生成画卷')
  const a=document.createElement('a'),out=URL.createObjectURL(blob);a.href=out;a.download='墨筑·'+poem.title+'·营造手卷.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(out),60000)
}
