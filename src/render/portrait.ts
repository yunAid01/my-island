import {tintGeometry} from './finishes.ts'
import * as T from 'three'
import {petForms} from './pet-forms.ts'

export type Kind='pajamas'|'curl'|'tiger'|'wawa'
const colors={pajamas:'#fff9ed',curl:'#aaa4ab',tiger:'#ffbd49',wawa:'#ffab48'}
const ink='#2c1d24'

// The studio exports 32 vertices per latitude. Split UVs at the nape
// while preserving the smooth Blender surface normals.
function unwrap(kind:Kind){
 const source=petForms[kind]
 const mesh=source.toNonIndexed()
 const uv:number[]=[]
 for(let i=0;i<source.index!.count;i+=3){
  const ids=[0,1,2].map(j=>source.index!.getX(i+j))
  const cap=ids.every(v=>Math.floor(v/32)===Math.floor(ids[0]!/32))
  const us=ids.map(v=>((v+8)%32)/32)
  ids.forEach((v,j)=>{
   let u=us[j]!
   if(cap)u=.01
   else if(u===0&&us.includes(31/32))u=1
   uv.push(u,.5+source.attributes.position!.getY(v)/.96)
  })
 }
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return tintGeometry(mesh,'fur')
}

// The ink is applied afterwards. The same strokes stay fixed on the
// coat in both eye poses, with short scallops for the curly puppy.
function groom(c:CanvasRenderingContext2D,kind:Kind){
 c.save()
 const curl=kind==='curl'
 for(let layer=0;layer<2;layer++){
  c.beginPath()
  for(let j=0;j<750;j++){
   const i=j+layer*750
   const x=6+1012*(i*.618034%1),y=9+352*(i*.754878%1)
   if(Math.abs(x-512)<121&&y>126&&y<266)continue
   const lean=4*Math.sin((x-512)*Math.PI/512)
   c.moveTo(x,y)
   if(curl)c.quadraticCurveTo(x+3,y+7,x+8,y+1)
   else c.quadraticCurveTo(x+lean,y+2,x+lean*.74,y+4+i%5)
  }
  c.lineWidth=curl?2.4:1.65
  c.strokeStyle=layer?'#fffdf235':'#60354219'
  c.stroke()
 }
 c.restore()
}

function paint(kind:Kind,blink:boolean,sheep=false){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=384
 const c=canvas.getContext('2d')!
 c.fillStyle=sheep?'#ffffff':colors[kind];c.fillRect(0,0,1024,384)
 groom(c,kind)
 c.translate(512,192);c.scale(1024/2880,384/960)
 c.lineCap='round';c.lineJoin='round'
 const stroke=(path:string,width=14,color=ink)=>{
  c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path))
 }
 const fill=(path:string,color:string)=>{c.fillStyle=color;c.fill(new Path2D(path))}
 function dot(x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color;c.save();c.translate(x,y);c.scale(w,h)
  c.fill(new Path2D("M-.94 .28 Q-1 -.42 -.53 -.82 Q-.12 -1.18 .44 -.94 Q1 -.69 .97 .12 Q.92 .95 .19 .99 Q-.73 1.07 -.94 .28Z"))
  c.restore()
 }
 const pink=kind==='pajamas',curl=kind==='curl',tiger=kind==='tiger'
 if(tiger||kind==='wawa'){
  fill(tiger?'M-1440 158 Q-850 158 -485 86 Q-265 37 0 58 Q265 37 485 86 Q850 158 1440 158 V490 H-1440Z':
   'M-1440 220 Q-600 210 -315 96 C-85 87 -109 50 0 -335 C109 50 85 87 315 96 Q600 210 1440 220 V490 H-1440Z','#fff7e7')
 }
 if(tiger){
  stroke('M0 -296 Q-5 -210 0 -144',22)
  stroke('M-82 -251 Q0 -263 82 -251 M-75 -202 Q0 -212 75 -202',23)
 }
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const glow=c.createRadialGradient(291,82,3,291,82,77)
  glow.addColorStop(0,'#ff827da6');glow.addColorStop(1,'#ff938700')
  c.save();c.translate(0,33);c.scale(1,.6);c.fillStyle=glow;c.fillRect(208,0,170,170);c.restore()
  if(tiger)stroke('M448 79 Q429 120 441 173 M534 95 Q510 129 522 162',25)
  if(sheep)stroke('M115 -103 Q151 -129 201 -138',22)
  else if(pink)stroke('M137 -103 Q174 -125 212 -122',16)
  if(curl)stroke('M152 -119 L190 -127',13)
  if(tiger)stroke('M132 -107 L192 -127',20)
  if(blink)stroke('M124 -3 Q175 27 223 -9',17)
  else{
   const x=curl?151:pink?178:175,r=curl?30:sheep?79:pink?73:tiger?51:63
   dot(x,-10,r,r*1.07,ink)
   dot(x-side*r*.27,-10-r*.33,r*.3,r*.28,'#fffef8')
   if(!curl)dot(x+side*r*.33,-10+r*.27,r*.19,r*.19,'#fff5e4')
   if(pink)dot(x-side*r*.28,19,11,11,'#fffdf6')
  }
  c.restore()
 }
 if(tiger){
  stroke('M-37 39 L-35 83 Q0 90 35 83 L37 39',21)
  stroke('M-29 145 L0 114 L29 145 M-103 100 L-78 98 M-105 129 L-78 126 M103 100 L78 98 M105 129 L78 126',15)
 }else{
  stroke(sheep?'M-99 71 C-75 -21 75 -21 99 71':pink?'M-111 60 Q-15 -15 111 60':curl?'M-101 53 Q-2 -4 101 53':'M-97 53 Q-10 2 97 53',pink?18:16)
  dot(0,70,pink?36:32,19,ink)
  dot(-9,64,10,4,'#815950')
  if(sheep){
   // The square white opening and wavy lip match the wool costume.
   fill('M-75 119 Q-41 99 0 116 Q49 98 75 119 L61 226 Q19 210 -2 222 Q-25 212 -65 222Z','#ffc8d4')
   stroke('M-66 121 Q-55 98 -19 111 Q0 120 22 110 Q53 98 66 120 M-59 212 Q-45 233 -10 222 Q5 217 26 224 Q53 231 61 209',18)
   const mouth='M-34 139 Q0 134 34 138 L33 197 Q0 203 -33 197Z'
   fill(mouth,'#fffefd')
   stroke(mouth,20)
  }else if(pink){
   c.translate(0,-14);c.scale(1.12,1.14)
   const lips='M-73 126 C-65 103 -35 102 -10 112 C14 119 53 96 70 125 C86 142 75 172 52 180 Q26 191 3 182 C-21 171 -55 196 -70 173 Q-83 151 -73 126Z'
   fill(lips,'#ff99ab')
   stroke('M-72 124 C-53 92 -15 117 5 112 Q53 101 72 125 M-73 161 C-64 190 -30 172 -9 177 Q50 195 72 165',17)
   stroke('M-37 143 Q-8 139 35 147',15)
  }else if(curl){
   dot(0,140,49,39,ink);dot(0,149,29,17,'#ff9a9b')
  }else stroke('M-32 139 Q-1 96 32 139',17)
 }
 // Prepare smaller maps in display space so thin dark ink survives minification.
 const texture=new T.CanvasTexture(canvas)
 const levels=[canvas]
 let prev=canvas
 while(prev.width>1||prev.height>1){
  const level=document.createElement('canvas')
  level.width=Math.max(1,prev.width>>1)
  level.height=Math.max(1,prev.height>>1)
  level.getContext('2d')!.drawImage(prev,0,0,level.width,level.height)
  levels.push(level)
  prev=level
 }
 texture.mipmaps=levels
 texture.generateMipmaps=false
 texture.anisotropy=4
 texture.colorSpace=T.SRGBColorSpace
 return texture
}

function study(kind:Kind,sheep=false,geometry=unwrap(kind)){
 const make=(closed:boolean)=>new T.MeshStandardMaterial({
  color:typeof document==='undefined'&&!sheep?colors[kind]:0xffffff,
  map:typeof document==='undefined'?null:paint(kind,closed,sheep),roughness:.92,vertexColors:true
 })
 return {geometry,open:make(false),closed:make(true)}
}
const cache=new Map<Kind,ReturnType<typeof study>>()
let lamb:ReturnType<typeof study>|undefined
export function portrait(head:T.Group,kind:Kind){
 if(!cache.has(kind))cache.set(kind,study(kind))
 const {geometry,open,closed}=cache.get(kind)!
 const face=new T.Mesh(geometry,open)
 face.name='portrait'
 face.castShadow=face.receiveShadow=true
 head.add(face)
 return (t:number,sheep=false)=>{
  const shut=(t+1)%3.6<.13
  if(sheep){
   lamb??=study('pajamas',true,geometry)
   face.material=shut?lamb.closed:lamb.open
  }else face.material=shut?closed:open
 }
}
