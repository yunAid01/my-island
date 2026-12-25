import * as T from 'three'

// Small, authored procedural materials; no downloaded assets or new realtime lights.
const canvas=(w:number,h:number)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h
 return {c,g:c.getContext('2d')!}
}
function texture(c:HTMLCanvasElement){
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4;return map
}
export const showroomLook=(now:number)=>{
 const local=new Date(now+9*3600000),hour=local.getUTCHours(),month=local.getUTCMonth()
 return {winter:month===11||month<2,phase:hour<6||hour>=19?'night':hour<8||hour>=16?'dusk':'day'} as const
}
function hills(g:CanvasRenderingContext2D,color:string,level:number,amp:number,offset:number){
 g.fillStyle=color;g.beginPath();g.moveTo(0,128)
 for(let x=0;x<=256;x+=4)g.lineTo(x,level+amp*Math.sin(x/64+offset)+amp*.42*Math.cos(x/29+offset*2))
 g.lineTo(256,128);g.closePath();g.fill()
}
function pine(g:CanvasRenderingContext2D,x:number,y:number,height:number,color:string,snow:boolean){
 g.fillStyle='#6d5440';g.fillRect(x-1.4,y-height*.25,2.8,height*.25)
 for(let i=0;i<3;i++){
  const top=y-height+i*height*.25,w=height*(.19+i*.055),bottom=top+height*.45
  g.fillStyle=color;g.beginPath();g.moveTo(x,top)
  g.quadraticCurveTo(x+w*.58,top+height*.30,x+w,bottom)
  g.quadraticCurveTo(x,bottom+height*.055,x-w,bottom)
  g.quadraticCurveTo(x-w*.58,top+height*.30,x,top);g.fill()
  if(snow){
   g.fillStyle='#f4eee1';g.beginPath();g.moveTo(x,top)
   g.lineTo(x+w*.55,top+height*.24);g.quadraticCurveTo(x,top+height*.19,x-w*.55,top+height*.24);g.closePath();g.fill()
  }
 }
}
export function showroomWindow(side:number,now:number){
 const {c,g}=canvas(256,128),map=texture(c)
 let signature=''
 function update(time:number){
  const {winter,phase}=showroomLook(time),key=phase+String(winter)
  if(signature===key)return
  signature=key
  const night=phase==='night',dusk=phase==='dusk'
  const sky=g.createLinearGradient(0,0,0,102)
  sky.addColorStop(0,night?'#344e70':dusk?'#a3c4cf':'#93cce1')
  sky.addColorStop(1,night?'#a1abc0':dusk?'#f8d8ae':'#f7edcf')
  g.fillStyle=sky;g.fillRect(0,0,256,128)
  g.fillStyle=night?'#fff0cc':'#fff5dc';g.beginPath();g.arc(side<0?62:196,28,night?10:15,0,Math.PI*2);g.fill()
  if(night)for(let i=0;i<13;i++){g.globalAlpha=.75;g.fillRect((i*59+19)%256,9+(i*17)%43,1.5,1.5)}g.globalAlpha=1
  if(!night){
   g.fillStyle=dusk?'#f1dfca':'#f5f3e7'
   for(const [x,y] of [[42,31],[164,20]] as const){g.beginPath();g.ellipse(x,y,24,5,0,0,Math.PI*2);g.ellipse(x+9,y-3,10,7,0,0,Math.PI*2);g.fill()}
  }
  hills(g,night?'#536d82':winter?'#c0d4d7':'#7ea8a3',67,9,side*.7)
  hills(g,night?'#526577':winter?'#dbe4e2':'#a2c3a0',83,8,side*.8+1)
  for(let i=0;i<7;i++)pine(g,12+i*40+(side>0?7:0),108+(i%3)*5,22+(i*13)%19,night?'#416360':i%2?'#659387':'#507e70',winter)
  hills(g,night?'#959d9f':winter?'#f4f0e5':'#b6ce9b',119,5,side)
  g.fillStyle=night?'#6c777e':'#a98d70';g.fillRect(36,109,184,3)
  for(let i=0;i<7;i++)g.fillRect(40+i*28,105,3,13)
  map.needsUpdate=true
 }
 update(now)
 return {map,update}
}
export function showroomRunner(){
 const {c,g}=canvas(128,320)
 g.fillStyle='#668d79';g.fillRect(0,0,128,320)
 g.fillStyle='rgba(255,249,223,.08)'
 for(let y=0;y<320;y+=2)g.fillRect(0,y,128,1)
 g.fillStyle='rgba(31,72,60,.07)'
 for(let x=0;x<128;x+=2)g.fillRect(x,0,1,320)
 g.strokeStyle='#dfd0a5';g.lineWidth=2;g.strokeRect(8,8,112,304)
 g.strokeStyle='#355f55';g.strokeRect(14,14,100,292)
 // Small woven lozenges are intentionally muted so the products stand out.
 for(let y=40;y<305;y+=48){
  g.strokeStyle='#b7c5a6';g.lineWidth=1.65;g.beginPath()
  g.moveTo(64,y-12);g.lineTo(77,y);g.lineTo(64,y+12);g.lineTo(51,y);g.closePath();g.stroke()
  g.fillStyle='#e3d5ab';g.fillRect(62,y-2,4,4)
 }
 const mat=new T.MeshStandardMaterial({map:texture(c),roughness:.98})
 const mesh=new T.Mesh(new T.PlaneGeometry(1.69,5.54),mat)
 mesh.name='showroom-woven-runner';mesh.rotation.x=-Math.PI/2;mesh.position.set(0,.017,-.03)
 return mesh
}
export function showroomShadows(){
 const {c,g}=canvas(64,64)
 const grad=g.createRadialGradient(32,32,7,32,32,31)
 grad.addColorStop(0,'rgba(58,45,34,.24)');grad.addColorStop(.69,'rgba(58,45,34,.12)');grad.addColorStop(1,'rgba(58,45,34,0)')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
 const material=new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false})
 const mesh=new T.Mesh(new T.PlaneGeometry(12.0,10.7),material)
 mesh.name='showroom-cutaway-shadow';mesh.rotation.x=-Math.PI/2;mesh.position.set(.29,-.306,.5);mesh.renderOrder=-2
 return mesh
}

export function showroomWindowLight(){
 const {c,g}=canvas(64,96)
 const grad=g.createRadialGradient(32,48,8,32,48,49)
 grad.addColorStop(0,'rgba(255,229,170,.28)');grad.addColorStop(.65,'rgba(255,232,178,.14)');grad.addColorStop(1,'rgba(255,232,178,0)')
 g.fillStyle=grad;g.fillRect(0,0,64,96)
 g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.55)'
 g.fillRect(30,0,4,96);g.fillRect(0,46,64,4)
 const mat=new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false})
 const meshes=[-1,1].map(s=>{
  const mesh=new T.Mesh(new T.PlaneGeometry(2.5,3.7),mat)
  mesh.name='showroom-baked-window-light'
  mesh.rotation.set(-Math.PI/2,0,s*.20);mesh.position.set(s*1.71,.013,-1.6)
  return mesh
 })
 return {meshes,setNight(night:boolean){mat.opacity=night?.08:1}}
}
