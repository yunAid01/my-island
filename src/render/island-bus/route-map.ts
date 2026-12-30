import * as T from 'three'

// All the lines of the little buses on one sheet: the stop by the railway on
// the left, where the bus goes on the right.
const colours=['#f2a13a','#e2725b','#4f7fb5','#5fa06a','#9a6bb0'],ink='#6b4a3a'
export function routeMap(lines:readonly (readonly [from:string,to:string])[],w:number,h:number){
 const c=document.createElement('canvas');c.width=760;c.height=Math.round(760*h/w)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const draw=()=>{
  const p=c.getContext('2d')!,round=(x:number,y:number,a:number,b:number,r:number)=>{p.beginPath();p.roundRect(x,y,a,b,r);p.fill()}
  p.fillStyle=ink;p.fillRect(0,0,c.width,c.height);p.fillStyle='#fff6df';round(12,12,c.width-24,c.height-24,20)
  p.fillStyle='#ffc83d';round(12,12,c.width-24,70,20);p.fillStyle=ink;p.textAlign='center';p.textBaseline='middle';p.font='44px Jua,sans-serif';p.fillText('복슬 버스 노선',c.width/2,49)
  const step=(c.height-112)/lines.length
  lines.forEach(([from,to],i)=>{
   const y=94+step*(i+.5)
   p.strokeStyle=p.fillStyle=colours[i%colours.length]!;p.lineWidth=9;p.beginPath();p.moveTo(322,y);p.lineTo(442,y);p.stroke()
   for(const x of [322,442]){p.fillStyle=colours[i%colours.length]!;p.beginPath();p.arc(x,y,14,0,7);p.fill();p.fillStyle='#fff6df';p.beginPath();p.arc(x,y,6.5,0,7);p.fill()}
   p.fillStyle=ink;p.font='38px Jua,sans-serif';p.textAlign='right';p.fillText(from,290,y+2,250);p.textAlign='left';p.fillText(to,474,y+2,260)
  })
  map.needsUpdate=true
 }
 draw();const text=lines.flat().join('')+'복슬 버스 노선'
 if(!document.fonts.check('38px Jua',text))void document.fonts.load('38px Jua',text).then(draw,()=>{})
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.14}))
}
