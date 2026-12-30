import * as T from 'three'
import {textured} from '../parts/material-grain.ts'
import {sculpture} from '../residents/visual/neighbor-model.ts'
import {contactShade} from '../sky/daylight.ts'
import {guides,type Fur} from '../../world/quests/island-guide.ts'
import type {Region} from '../../world/land/terrain.ts'

// A round loaf cat from the owner's sketch (references/characters/guide-cat-sketch.webp):
// head and body are one soft loaf, ears on top, stubby paws and an upright tail.
const furs={
 calico:{base:'#fbf6ea',patch:'#e39a4c',belly:'#ffffff',ink:'#2a2226',ear:'#f3b2b6'},
 black:{base:'#3a3538',patch:'#2a2629',belly:'#5b5458',ink:'#f6efe4',ear:'#c98a8f'},
 white:{base:'#fbf8f2',patch:'#ece6dc',belly:'#ffffff',ink:'#2a2226',ear:'#f3b2b6'},
 grey:{base:'#a7a8ad',patch:'#8d8e94',belly:'#e8e6e2',ink:'#2a2226',ear:'#e7a6ab'},
 orange:{base:'#f2a65a',patch:'#d9823a',belly:'#fff1dc',ink:'#2a2226',ear:'#f3a7a0'},
 tuxedo:{base:'#2f2b2e',patch:'#2f2b2e',belly:'#fbf8f2',ink:'#2a2226',ear:'#d9959a'},
 cream:{base:'#f4e3c3',patch:'#a98463',belly:'#fff6e6',ink:'#2a2226',ear:'#eeb0a6'},
 blue:{base:'#8d9bb0',patch:'#7a879b',belly:'#c9d1dc',ink:'#2a2226',ear:'#d9a0aa'},
 tabby:{base:'#b48a62',patch:'#7d5a3c',belly:'#f1e2cc',ink:'#2a2226',ear:'#e7a6a0'}
} as const
const caps:Record<Region,number>={home:0x127977,lava:0xd8492f,ice:0x5b8fd9,sky:0x6fb7e0,amazon:0x4f9a52,deep:0x2f6f9a,desert:0xd99a3e,moon:0x6b5fae,squirrel:0xb5652e}

// Coats are kept between visits, so returning to an island paints nothing new.
const coats=new Map<string,T.MeshStandardMaterial>()
function coat(fur:Fur,blink:boolean){
 const key=fur+(blink?'-blink':''),made=coats.get(key)??textured(paintCoat(fur,blink),'fur')
 coats.set(key,made)
 return made
}
function paintCoat(fur:Fur,blink:boolean){
 const c=furs[fur]
 if(typeof document==='undefined')return new T.MeshStandardMaterial({color:new T.Color(c.base),roughness:.95})
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const p=canvas.getContext('2d')!
 p.fillStyle=c.base;p.fillRect(0,0,512,512)
 const blob=(x:number,y:number,w:number,h:number,col:string,r=0)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,w,h,r,0,Math.PI*2);p.fill()}
 // UV: x = 256 + 366·x, y = 256 − 366·y in the loaf's own units (face centre ≈ (0, 0.1)).
 if(fur==='tabby'||fur==='orange'||fur==='grey'||fur==='blue')for(let i=0;i<5;i++){
  p.strokeStyle=c.patch;p.lineWidth=13;p.lineCap='round'
  p.beginPath();p.moveTo(40+i*12,120+i*64);p.quadraticCurveTo(80,150+i*64,60+i*8,190+i*64);p.stroke()
  p.beginPath();p.moveTo(472-i*12,120+i*64);p.quadraticCurveTo(432,150+i*64,452-i*8,190+i*64);p.stroke()
 }
 if(fur==='tabby'||fur==='orange')for(const x of [-30,0,30]){p.strokeStyle=c.patch;p.lineWidth=11;p.beginPath();p.moveTo(256+x,90);p.lineTo(256+x*.7,135);p.stroke()}
 if(fur==='cream'){blob(256,212,120,70,c.patch);blob(160,150,40,50,c.patch);blob(352,150,40,50,c.patch)}
 // The sketch marks a round patch under each ear.
 if(fur==='calico'){blob(140,120,84,74,c.patch,.4);blob(384,116,92,66,'#4a4045',-.3)}
 if(fur==='white'){blob(150,330,60,40,c.patch);blob(380,360,50,34,c.patch)}
 // Light muzzle and chest; the tuxedo gets a white bib.
 blob(256,262,fur==='tuxedo'?150:120,fur==='tuxedo'?170:80,c.belly)
 blob(256,232,92,56,c.belly)
 const ink=fur==='black'||fur==='tuxedo'?'#1d1a1c':c.ink
 const stroke=(d:string,w:number,col=ink)=>{p.strokeStyle=col;p.lineWidth=w;p.lineCap='round';p.lineJoin='round';p.stroke(new Path2D(d))}
 // Small dot eyes, a tiny nose, puffed cheeks and a pouty little mouth.
 if(blink)for(const s of [-1,1])stroke(`M${256+s*48} 196q${s*12} 8 ${s*24} 0`,6,fur==='black'?'#f1e7da':ink)
 else for(const s of [-1,1]){blob(256+s*60,196,9,11,fur==='black'?'#f1e7da':ink);blob(256+s*57,192,3,3,'#fff')}
 blob(256,214,7,5,'#d7838a')
 stroke('M228 238q-14 -10 -26 4q14 16 30 6M284 238q14 -10 26 4q-14 16 -30 6',5)
 stroke('M236 246q20 10 40 0',5)
 for(const s of [-1,1])for(const k of [0,1,2])stroke(`M${256+s*104} ${218+k*14}l${s*52} ${k*8-8}`,3,fur==='black'?'#d9d0c6':'#6b5e5a')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.95})
}

// One unbroken tube: out of the rump, up, then over into a plump round tip.
function tailShape(base:number,tip:number){
 const curve=new T.CatmullRomCurve3([[0,0,0],[.03,.06,-.22],[.07,.3,-.36],[.12,.56,-.38],[.2,.74,-.46],[.3,.76,-.6]].map(([x,y,z])=>new T.Vector3(x,y,z)))
 const steps=26,sides=12,g=new T.TubeGeometry(curve,steps,1,sides),pos=g.getAttribute('position'),centre=new T.Vector3(),v=new T.Vector3()
 const colors=new Float32Array(pos.count*3),a=new T.Color(base),b=new T.Color(tip)
 for(let i=0;i<=steps;i++){
  const u=i/steps
  // Slim at the root, widest near the tip, closed by a half circle.
  const r=(.075+.05*u)*Math.sqrt(Math.max(0,1-Math.max(0,(u-.86)/.14)**2))
  curve.getPointAt(u,centre)
  for(let j=0;j<=sides;j++){
   const k=i*(sides+1)+j,c=u>.72?b:a
   v.fromBufferAttribute(pos,k).sub(centre).multiplyScalar(r).add(centre)
   pos.setXYZ(k,v.x,v.y,v.z)
   colors.set([c.r,c.g,c.b],k*3)
  }
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
const size=.86
function loafCat(id:Region){
 const fur=guides[id].fur,c=furs[fur]
 const root=new T.Group();root.name='guide-cat-'+id
 // One metre tall, so the guide reads next to a two metre visitor.
 const loaf=new T.Group();loaf.scale.setScalar(size);root.add(loaf)
 const open=coat(fur,false),shut=coat(fur,true)
 // The loaf: front is +z. Rows are shifted down half a unit for the face UVs.
 const b=sculpture(open)
 b.rings(0xffffff,[[-.48,.3,.36],[-.42,.52,.6],[-.25,.64,.72,0,.02],[-.05,.66,.75,0,.04],[.15,.6,.69,0,.05],[.32,.48,.57,0,.06],[.43,.3,.37,0,.07],[.48,.05,.06,0,.07]],36,.85)
 const body=b.mesh(loaf,'guide-cat-body')
 body.position.y=.5
 const paint=textured(new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),'fur')
 const parts=sculpture(paint),hex=(s:string)=>new T.Color(s).getHex()
 const ears=new T.Group();ears.position.y=.5;loaf.add(ears)
 for(const s of [-1,1]){
  parts.rings(hex(c.base),[[.36,.18,.13,s*.36,.24],[.55,.11,.08,s*.39,.26],[.71,.01,.01,s*.42,.27]],12)
  parts.rings(hex(c.ear),[[.4,.1,.04,s*.36,.33],[.58,.04,.02,s*.39,.32]],10)
 }
 parts.mesh(ears,'guide-cat-ears')
 // Stubby paws, each on its own pivot: diagonal pairs step together.
 const paws=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{
  const pivot=new T.Group();pivot.position.set(x!*(z!>0?.3:.38),0,z!>0?.56:-.48);loaf.add(pivot)
  const paw=sculpture(paint)
  paw.rings(hex(z!>0||fur==='tuxedo'?c.belly:c.base),[[0,.1,.11,0,.03],[.05,.15,.17,0,.04],[.13,.14,.15,0,.02],[.24,.11,.11]],14)
  paw.mesh(pivot,'guide-cat-paw')
  return {pivot,x:x!,z:z!,home:pivot.position.z}
 })
 // Tail rises from the back right and curls forward at the tip.
 const tail=new T.Group();tail.name='guide-cat-tail';tail.position.set(.16,.3,-.6);loaf.add(tail)
 const plume=new T.Mesh(tailShape(hex(c.base),hex(fur==='tabby'||fur==='orange'?c.patch:c.base)),paint)
 plume.name='guide-cat-tail-fur';plume.castShadow=plume.receiveShadow=true;tail.add(plume)
 // The island guide cap sits between the ears.
 const cap=sculpture(paint),tone=caps[id]
 cap.rings(tone,[[.88,.24,.22,0,.12],[.94,.25,.23,0,.12],[1.02,.2,.19,0,.12],[1.07,.12,.12,0,.12]],18,.85)
 cap.rings(new T.Color(tone).multiplyScalar(.75).getHex(),[[.88,.2,.1,0,.36],[.9,.21,.12,0,.37]],14)
 cap.bead(0xffcf4a,0,.97,.34,.05,.05,.02)
 const hat=cap.mesh(loaf,'guide-cat-cap')
 let phase=0
 // d is the distance walked this frame, so the paws never slide.
 return {root,animate(t:number,d:number,greet:boolean){
  phase+=d*7
  const moving=Math.min(1,d*44),hop=Math.abs(Math.sin(phase))*moving
  const breath=Math.sin(t*1.9)
  body.scale.set(1+.008*breath,1+.016*breath-.02*hop,1+.012*hop)
  body.position.y=.5+.05*hop
  body.rotation.z=.045*Math.sin(phase)*moving
  ears.position.y=.5+.05*hop+.008*breath
  ears.rotation.z=body.rotation.z+.05*Math.max(0,Math.sin(t*1.7))**24
  hat.position.y=ears.position.y-.5;hat.rotation.z=body.rotation.z
  tail.rotation.set(.12*Math.sin(t*1.3),.3*Math.sin(t*.9)-.25*Math.sin(phase)*moving,.16*Math.sin(t*1.7))
  for(const p of paws){
   const step=phase+(p.x*p.z>0?0:Math.PI),wave=greet&&p.x>0&&p.z>0?1-moving:0
   p.pivot.position.z=p.home+.13*Math.sin(step)*moving+.12*wave
   p.pivot.position.y=.1*Math.max(0,Math.cos(step))*moving+wave*(.3+.07*Math.sin(t*7))
   p.pivot.rotation.x=-1.1*wave
  }
  body.material=Math.cos(t*1.713)>.985?shut:open
 }}
}
// The harbor guide keeps one actor and swaps its coat as visitors change island.
export function guideCat(scene:T.Object3D){
 const root=new T.Group();root.name='harbor-guide';scene.add(root)
 contactShade(root,1.5)()
 const cats=new Map<Region,ReturnType<typeof loafCat>>()
 return {root,animate(t:number,d:number,greet:boolean,id:Region){
  let cat=cats.get(id)
  if(!cat){cat=loafCat(id);cats.set(id,cat);root.add(cat.root)}
  for(const [key,other] of cats)other.root.visible=key===id
  cat.animate(t,d,greet)
 }}
}
