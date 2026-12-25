import * as T from 'three'
import {previewRenderer} from '../../preview-stage.ts'
import {cardAtlas,cellBounds,faceCell,cell,gemTones,type Deck} from '../art/card-atlas.ts'
import {cardSize,heldFan,loose,roomFor,type Room,type Spot} from './card-layout.ts'
import {cardParlor} from './card-parlor.ts'
import {sitter,sitterKey,type Clothes,type SeatedModel,type Sitter} from './card-seats.ts'
import {arrange,mixed,moved} from '../../../world/cards/deck/card-gesture.ts'

// One first-person table for every card game. A game describes where things
// are; this module owns the scene, the motion and the touchable buttons that
// lie exactly over what is drawn.
type Act={label:string,pick?:()=>void,mark?:Record<string,string>,pressed?:boolean}
export type TableCard=Partial<Act>&{key:string,deck:Deck,face?:string,
 at:{hand:true}|{seat:number,slot:number,of:number}|Spot,glow?:boolean,toss?:()=>void,badge?:string}
export type TableSeat={who:Sitter,name:string,note:string,active:boolean,clothes?:Clothes,lift?:number[],mix?:number,offer?:boolean,empty?:boolean}
export type TableStack={key:string,deck:Deck,count:number,x:number,z:number,size?:number}&Partial<Act>
export type TableGem={key:string,color:number,x:number,z:number,y?:number,size?:number,badge?:string}&Partial<Act>
export type TableModel={game:string,seats:TableSeat[],cards:TableCard[],stacks?:TableStack[],gems?:TableGem[],
 // Cards that appear out of nowhere come from here: a seat's fan or a stack.
 from?:{seat:number}|{stack:string}|{hand:true},
 // The chair changed hands: whatever is new was already lying there.
 snap?:boolean,
 // Lean over the table when what matters lies flat on it.
 over?:boolean}
export type HandLook={order:string[],lift:number[],mix:number}

const thick=cardSize.thick
function rounded(w:number,h:number,r:number){
 const s=new T.Shape(),x=w/2,y=h/2
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0,false);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2,false)
 s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false)
 return s
}
const outline=rounded(cardSize.w,cardSize.h,.052).getPoints(5)
const shapes=new Map<string,T.BufferGeometry>()
// Local +z is the face, -z the back and the edge samples the paper margin.
export function cardGeometry(deck:Deck,face?:string){
 const n=faceCell(deck,face),key=deck+n,old=shapes.get(key);if(old)return old
 const position:number[]=[],normal:number[]=[],uv:number[]=[],index:number[]=[],m=outline.length-1
 const side=(z:number,c:number)=>{
  const {u0,u1,v0,v1}=cellBounds(c),base=position.length/3
  for(const p of [new T.Vector2(),...outline.slice(0,m)]){
   position.push(p.x,p.y,z);normal.push(0,0,Math.sign(z))
   const u=p.x/cardSize.w+.5,v=p.y/cardSize.h+.5;uv.push(u0+(z>0?u:1-u)*(u1-u0),v0+v*(v1-v0))
  }
  for(let i=0;i<m;i++){const a=base+1+i,b=base+1+(i+1)%m;index.push(base,...(z>0?[a,b]:[b,a]))}
 }
 side(thick/2,n);side(-thick/2,0)
 const paper=(cell.size-6)/cell.size,base=position.length/3
 for(let i=0;i<=m;i++){const p=outline[i%m]!,l=Math.hypot(p.x,p.y);for(const z of [thick/2,-thick/2]){position.push(p.x,p.y,z);normal.push(p.x/l,p.y/l,0);uv.push(paper,1-paper)}}
 for(let i=0;i<m;i++){const a=base+i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 shapes.set(key,g);return g
}
// Cut stones keep hard edges in the geometry itself, so the material stays smooth.
const faceted=(g:T.BufferGeometry)=>{const cut=g.toNonIndexed();cut.computeVertexNormals();return cut}
const jewel=[faceted(new T.ConeGeometry(1,1.35,3)),new T.OctahedronGeometry(1),faceted(new T.CylinderGeometry(.72,1,.8,8)),new T.OctahedronGeometry(1)]
jewel[0]!.scale(1.05,.8,1.05);jewel[3]!.scale(.72,1.15,.72)
const jewelInk=gemTones.map(([,mid],i)=>new T.MeshStandardMaterial({color:mid,emissive:gemTones[i]![2],emissiveIntensity:.35,roughness:.16,metalness:.12}))
const halo=new T.MeshBasicMaterial({color:0xffe27d,transparent:true,opacity:.95})
const haloShape=new T.ShapeGeometry((()=>{const s=rounded(cardSize.w+.075,cardSize.h+.075,.08);s.holes.push(new T.Path(rounded(cardSize.w-.02,cardSize.h-.02,.05).getPoints(5)));return s})())

type Pose={p:T.Vector3,q:T.Quaternion,s:number}
type Body={mesh:T.Object3D,from:Pose,to:Pose,start:number,time:number,hop:number,held:boolean}
const pose=():Pose=>({p:new T.Vector3(),q:new T.Quaternion(),s:1})
const flat=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),flip=new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI,0))
const up=new T.Vector3(0,1,0)
const css=`.ct{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.ct canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ct .ct-keys button{all:unset!important;position:absolute!important;box-sizing:border-box!important;cursor:pointer!important;border-radius:8px!important;touch-action:none!important;color:transparent!important;font-size:1px!important;-webkit-tap-highlight-color:transparent!important;left:var(--x)!important;top:var(--y)!important;width:var(--w)!important;height:var(--h)!important;z-index:var(--z)!important}
.ct .ct-keys button[aria-disabled=true]{cursor:default!important}
.ct .ct-keys button:focus-visible{outline:3px solid #ffe27d!important;outline-offset:1px!important}
.ct-keys [data-badge]:after{content:attr(data-badge);position:absolute;right:-7px;top:-9px;min-width:22px;height:22px;border-radius:11px;background:#e2543f;color:#fff8e6;font:800 13px/22px ui-rounded,sans-serif;text-align:center;box-shadow:0 2px 5px #0005}
.ct-name{position:absolute;transform:translate(-50%,-100%);display:grid;justify-items:center;padding:6px 14px 7px;border-radius:17px;background:#fffaeaf2;color:#5b4033;font-weight:800;font-size:14px;line-height:1.2;white-space:nowrap;box-shadow:0 3px 0 #cfb58e99,0 7px 16px #20100b44;pointer-events:none}
.ct-name small{font-size:11.5px;color:#8d6b57;font-weight:700}
.ct-name.current{background:#ffe07e;box-shadow:0 3px 0 #c98f38,0 0 0 4px #ffe9a455}
.ct-name.current:before{content:"";position:absolute;bottom:-7px;width:14px;height:14px;border-radius:4px;background:#ffe07e;transform:rotate(45deg);z-index:-1}
@media(max-width:560px){.ct-name{font-size:12.5px;padding:4px 10px 5px}.ct-name small{font-size:10.5px}}`

export function cardTable3d(host:HTMLElement,onLook:(look:HandLook)=>void=()=>{}){
 const box=document.createElement('div');box.className='ct'
 box.innerHTML='<style>'+css+'</style><canvas aria-hidden="true"></canvas><div class="ct-names" aria-hidden="true"></div><div class="ct-keys"></div>'
 host.prepend(box)
 const canvas=box.querySelector('canvas')!,paint=canvas.getContext('2d')!,keys=box.querySelector<HTMLElement>('.ct-keys')!,names=box.querySelector<HTMLElement>('.ct-names')!
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,30),parlor=cardParlor(scene)
 const eyeSpace=new T.Matrix4(),bodies=new Map<string,Body>(),buttons=new Map<string,HTMLButtonElement>()
 const seated=new Map<string,SeatedModel>(),shown=new Map<string,{model:SeatedModel,at:T.Vector3,yaw:number,reach:number,seat:TableSeat}>()
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let model:TableModel|undefined,room:Room={half:0},order:string[]=[],mix=0,hover='',drag:{key:string,x:number,y:number,moved:boolean,wx:number,wy:number}|undefined
 let raf=0,width=0,height=0,ratio=1,slow=false,cost=0,painted=0,dirty=true,gathering=0,insets={top:64,bottom:96,side:0},gameName='',last=0
 const clock=()=>performance.now()/1000
 const ease=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2

 function measure(){
  const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight)
  if(w===width&&h===height)return false
  width=w;height=h;ratio=Math.min(devicePixelRatio||1,w<700?1.6:1.5)*(slow?.55:1)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  frameCamera();return true
 }
 function frameCamera(){
  const aspect=width/height
  room=roomFor(aspect);parlor.fit(room.half)
  const tall=aspect<.95
  camera.aspect=aspect
  const over=!!model?.over
  camera.position.set(0,over?tall?4.9:3.6:tall?3.5:2.85,over?tall?3.1:3.25:tall?4.3:4.05)
  camera.lookAt(0,over?0:tall?.1:.2,over?tall?-.72:-.6:tall?-.55:-.95)
  // Wide enough for the cloth, tall enough for the friends' heads.
  const across=Math.atan((room.half+(tall?.16:.5))/(tall?4.6:4.9)),need=2*Math.atan(Math.tan(across)/aspect)*180/Math.PI
  camera.fov=T.MathUtils.clamp(need,38,tall?62:46);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  eyeSpace.copy(camera.matrixWorld);dirty=true
 }
 const depth=1.62,scratch=new T.Vector3()
 function view(){const hh=Math.tan(camera.fov*Math.PI/360)*depth;return {hh,hw:hh*camera.aspect,px:2*hh/height}}
 function handSize(){const {hh,px}=view(),tall=width/height<.95;return Math.min(hh*(tall?.38:.46),px*(tall?150:172))}
 function handPose(i:number,n:number,raised:boolean,key:string):Pose{
  const {hh,hw,px}=view(),h=handSize(),reach=Math.max(.2,(width<700?27:30)*px/h),{cards}=heldFan(n,Math.min(hw*1.88-insets.side*2*px,h*8)/h,reach),c=cards[i]!
  const out=pose(),lift=raised?.2:hover===key?.07:0
  out.p.set(c.x*h,-hh+insets.bottom*px+h*.54+(c.y+lift)*h,-depth+c.depth*.0035+(raised?.006:0))
  if(gathering>clock()){out.p.x=loose(key,.05)*h;out.p.y=-hh+insets.bottom*px+h*.75;out.q.setFromEuler(new T.Euler(0,0,loose(key,.12)))}
  else out.q.setFromEuler(new T.Euler(-.05,0,c.tilt))
  out.p.applyMatrix4(eyeSpace);out.q.premultiply(camera.quaternion);out.s=h/cardSize.h
  return out
 }
 function seatPose(s:number,slot:number,of:number,raised:boolean,offer:boolean):Pose{
  const seat=shown.get(String(s))!,out=pose(),two=offer&&of>10&&room.half<2,per=two?Math.ceil(of/2):of,row=two?Math.floor(slot/per):0
  const size=Math.min(per,of-row*per),k=slot-row*per-(size-1)/2,u=size<2?0:k/((size-1)/2)
  const open=offer?Math.min(.27,(room.half*1.72)/Math.max(1,size)):Math.min(.105,.86/Math.max(1,size)),scale=offer?.62:.52
  const turn=-u*(offer?.16:.42)*Math.min(1,size/6)
  out.p.set(k*open,(offer?.14:0)-(offer?.05:.09)*u*u+(raised?.17:0)+(two?(.5-row)*.36:0),(offer?.34:0)+slot*.006)
  // Its owner reads the faces, so the backs lean toward me.
  out.q.setFromEuler(new T.Euler(.16,Math.PI,-turn));out.s=scale
  out.p.add(scratch.copy(seat.model.hold).multiplyScalar(seat.model.root.scale.x)).applyAxisAngle(up,seat.yaw).add(seat.at)
  out.q.premultiply(new T.Quaternion().setFromAxisAngle(up,seat.yaw));return out
 }
 function tablePose(s:Spot):Pose{
  const out=pose();out.p.set(s.x,.022+(s.y??0),s.z);out.q.setFromAxisAngle(up,s.turn??0).multiply(flat)
  if(!s.up)out.q.multiply(flip)
  out.s=s.size??1;return out
 }
 const raisedInHand=(c:TableCard)=>!!c.pressed
 function goal(c:TableCard):Pose{
  if('hand'in c.at)return handPose(order.indexOf(c.key),order.length,raisedInHand(c),c.key)
  if('slot'in c.at){const seat=model!.seats[c.at.seat]!;return seatPose(c.at.seat,c.at.slot,c.at.of,!!seat.lift?.includes(c.at.slot)||hover===c.key,!!seat.offer)}
  return tablePose(c.at)
 }
 function current(b:Body,now:number,out:Pose){
  const t=b.time?Math.min(1,Math.max(0,(now-b.start)/b.time)):1,e=ease(t)
  out.p.lerpVectors(b.from.p,b.to.p,e);out.p.y+=b.hop*4*t*(1-t)
  out.q.slerpQuaternions(b.from.q,b.to.q,e);out.s=b.from.s+(b.to.s-b.from.s)*e
  return t
 }
 function send(b:Body,to:Pose,now:number,quick=false,delay=0){
  if(b.to.p.distanceToSquared(to.p)<1e-8&&Math.abs(b.to.q.dot(to.q))>.99999&&Math.abs(b.to.s-to.s)<1e-5)return
  const here=current(b,now,pose()) ;void here
  const from=pose();current(b,now,from);b.from=from;b.to=to
  const far=from.p.distanceTo(to.p)
  // Flight time follows the height a card is tossed to, as gravity would have it.
  b.hop=quick||far<.35?0:Math.min(.55,.1+far*.11);b.start=now+delay
  b.time=calm?0:quick?.16:far<.35?.22:Math.min(.8,Math.max(.34,2*Math.sqrt(2*b.hop/9.8)+far*.045))
  dirty=true
 }
 function entry(from:TableModel['from']):Pose{
  if(from&&'seat'in from&&shown.has(String(from.seat)))return seatPose(from.seat,0,1,true,false)
  if(from&&'hand'in from)return (()=>{const p=pose();p.p.set(0,-.5,-depth).applyMatrix4(eyeSpace);p.q.copy(camera.quaternion);p.s=.4;return p})()
  const stack=model?.stacks?.find(s=>!from||!('stack'in from)||s.key===from.stack)
  return stack?tablePose({x:stack.x,z:stack.z,y:stack.count*thick*.55+.05,size:stack.size??1}):tablePose({x:-room.half*.4,z:-.3})
 }
 function place(){
  if(!model)return
  const now=clock();let delay=0
  const alive=new Set<string>()
  const add=(key:string,make:()=>T.Object3D,to:Pose,held:boolean,quick:boolean,start?:Pose)=>{
   alive.add(key);let b=bodies.get(key)
   if(!b){
    const from=start??(model!.snap?to:entry(model!.from));b={mesh:make(),from,to:from,start:now,time:0,hop:0,held}
    scene.add(b.mesh);bodies.set(key,b);send(b,to,now,false,calm?0:delay);delay+=.045
   }else send(b,to,now,quick)
   b.held=held;return b
  }
  for(const c of model.cards){
   const held='hand'in c.at
   const b=add('c/'+c.key,()=>{const m=new T.Mesh(cardGeometry(c.deck,c.face),cardAtlas(c.deck).material);void cardAtlas(c.deck).ready.then(()=>{dirty=true});m.receiveShadow=true;return m},goal(c),held,(held&&bodies.get('c/'+c.key)?.held===true)||hover===c.key)
   const mesh=b.mesh as T.Mesh;mesh.geometry=cardGeometry(c.deck,c.face);mesh.castShadow=!held
   let ring=mesh.children[0]
   if(c.glow&&!ring){ring=new T.Mesh(haloShape,halo);ring.position.z=thick*.7;mesh.add(ring)}
   if(ring)ring.visible=!!c.glow
  }
  for(const s of model.stacks??[]){
   if(!s.count){continue}
   const at=tablePose({x:s.x,z:s.z,size:s.size??1}),b=add('s/'+s.key,()=>{const m=new T.Mesh(cardGeometry(s.deck),cardAtlas(s.deck).material);m.castShadow=m.receiveShadow=true;return m},at,false,true,at)
   // A stack is one thick card: its height tells how many are left.
   b.mesh.userData.tall=Math.max(1,s.count*.62)
  }
  for(const g of model.gems??[]){
   const at=pose();at.p.set(g.x,.03+(g.size??.1)*.62+(g.y??0),g.z);at.q.setFromAxisAngle(up,loose(g.key,1.5));at.s=g.size??.1
   add('g/'+g.key,()=>{const m=new T.Mesh(jewel[g.color]!,jewelInk[g.color]!);m.castShadow=true;return m},at,false,false)
  }
  for(const [key,b] of bodies)if(!alive.has(key)){scene.remove(b.mesh);bodies.delete(key)}
  buttonsFor();dirty=true
 }
 const corner=new T.Vector3()
 function screen(to:Pose,w=cardSize.w,h=cardSize.h){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
  for(const u of [-.5,.5])for(const v of [-.5,.5]){
   corner.set(u*w*to.s,v*h*to.s,0).applyQuaternion(to.q).add(to.p).project(camera)
   const x=(corner.x*.5+.5)*width,y=(.5-corner.y*.5)*height;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  return [x0,y0,x1-x0,y1-y0] as const
 }
 function key(id:string,act:Partial<Act>&{badge?:string,toss?:()=>void},to:Pose,z:number,hand:boolean,w?:number,h?:number){
  let b=buttons.get(id)
  if(!b){
   b=document.createElement('button');b.type='button';buttons.set(id,b);keys.append(b)
   b.onpointerenter=e=>{if(e.pointerType==='mouse')point(id)};b.onpointerleave=()=>{if(hover===id)point('')}
   b.onfocus=()=>{if(b!.matches(':focus-visible'))point(id)};b.onblur=()=>{if(hover===id)point('')}
  }
  const [x,y,bw,bh]=screen(to,w,h)
  const pad=Math.max(0,(34-Math.min(bw,bh))/2)*(hand?0:1)
  for(const [k,v] of [['x',x-pad],['y',y-pad],['w',bw+pad*2],['h',bh+pad*2]] as const)b.style.setProperty('--'+k,v+'px')
  b.style.setProperty('--z',String(z))
  b.setAttribute('aria-label',act.label??'');b.textContent=act.label??''
  const off=!act.pick;b.setAttribute('aria-disabled',String(off));if(off)b.dataset.idle='';else delete b.dataset.idle
  if(act.pressed===undefined)b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',String(act.pressed))
  if(act.badge)b.dataset.badge=act.badge;else delete b.dataset.badge
  for(const [k,v] of Object.entries(act.mark??{}))b.dataset[k]=v
  b.onclick=()=>{if(b!.dataset.dragged){delete b!.dataset.dragged;return}act.pick?.()}
  if(hand)grab(b,id,act)
  return b
 }
 function buttonsFor(){
  if(!model||!width)return
  const live=new Set<string>()
  const add=(id:string,...rest:[Parameters<typeof key>[1],Pose,number,boolean,number?,number?])=>{live.add(id);key(id,...rest)}
  for(const c of model.cards){
   const hand='hand'in c.at
   if(!hand&&!c.pick&&!c.badge)continue
   add(c.key,c,goal(c),hand?200+order.indexOf(c.key):'slot'in c.at?20+c.at.slot:50,hand)
  }
  for(const s of model.stacks??[])if(s.pick&&s.count)add('stack-'+s.key,s,tablePose({x:s.x,z:s.z,y:s.count*thick*.6,size:s.size??1}),60,false)
  for(const g of model.gems??[])if(g.pick||g.badge){const p=pose();p.p.set(g.x,.1+(g.y??0)*.5,g.z);p.q.copy(camera.quaternion);p.s=1;add('gem-'+g.key,g,p,70,false,(g.size??.1)*3,(g.size??.1)*3+(g.y??0))}
  for(const [id,b] of buttons)if(!live.has(id)){if(hover===id)hover='';b.remove();buttons.delete(id)}
  // Reading order follows the hand as it is arranged, not as it was dealt.
  const wanted=order.filter(k=>buttons.has(k)).map(k=>buttons.get(k)!)
  if(wanted.some((b,i)=>keys.children[keys.children.length-wanted.length+i]!==b)&&!wanted.includes(document.activeElement as HTMLButtonElement)&&!drag)keys.append(...wanted)
 }
 function point(id:string){if(drag||hover===id)return;hover=id;place()}
 function look(){
  if(!model)return
  const lift=order.flatMap((k,i)=>model!.cards.find(c=>c.key===k)?.pressed?[i]:[])
  onLook({order:order.slice(),lift,mix})
 }
 // Picking a card up: slide it along the fan to rearrange, or push it up onto
 // the cloth to play it.
 function grab(b:HTMLButtonElement,id:string,act:Partial<Act>&{toss?:()=>void}){
  b.onpointerdown=e=>{if(e.button||drag)return;drag={key:id,x:e.clientX,y:e.clientY,moved:false,wx:0,wy:0};b.setPointerCapture(e.pointerId)}
  b.onpointermove=e=>{
   if(drag?.key!==id)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<9)return
   drag.moved=true;const r=box.getBoundingClientRect(),{hh,px}=view()
   const body=bodies.get('c/'+id);if(!body)return
   const to=pose(),h=handSize();to.p.set((e.clientX-r.left-width/2)*px,hh-(e.clientY-r.top)*px,-depth+.2).applyMatrix4(eyeSpace);to.q.setFromEuler(new T.Euler(0,0,T.MathUtils.clamp(-dx*.001,-.2,.2))).premultiply(camera.quaternion);to.s=h/cardSize.h
   body.from=to;body.to=to;body.time=0;dirty=true
   if(dy>-height*.16){
    // Nearest gap in the fan, ignoring the card in my fingers.
    let best=order.indexOf(id),near=Infinity
    order.forEach((_,i)=>{const [x,y,w,hh2]=screen(handPose(i,order.length,false,'')),d=Math.abs(e.clientX-r.left-x-Math.min(w,30)/2)+Math.abs(e.clientY-r.top-y-hh2/2)*.6;if(d<near){near=d;best=i}})
    const next=moved(order,id,best)
    if(next.some((k,i)=>k!==order[i])){order=next;for(const c of model!.cards)if('hand'in c.at&&c.key!==id){const other=bodies.get('c/'+c.key);if(other)send(other,goal(c),clock(),true)}look()}
   }
  }
  const drop=(e:PointerEvent,cancel=false)=>{
   if(drag?.key!==id)return
   const was=drag;drag=undefined
   if(!was.moved)return
   b.dataset.dragged='';setTimeout(()=>delete b.dataset.dragged,0)
   place()
   if(!cancel&&e.clientY-was.y<-height*.16)act.toss?.()
  }
  b.onpointerup=e=>drop(e);b.onpointercancel=e=>drop(e,true)
 }
 function seats(){
  if(!model)return
  const n=model.seats.length,used=new Set<string>()
  names.replaceChildren()
  for(const [i,s] of model.seats.entries()){
   const id=sitterKey(s.who)+(model.seats.slice(0,i).some(o=>sitterKey(o.who)===sitterKey(s.who))?'-'+i:'')
   let m=seated.get(id);if(!m){m=sitter(scene,s.who);seated.set(id,m);m.root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})}
   used.add(id)
   const k=i-(n-1)/2,at=new T.Vector3(k*(room.half<2?1.62:n===3?1.95:2.3),0,-2.08+(n===3&&i===1?-.16:.09*Math.abs(k))),yaw=-k*(n>1?.34:0)
   m.root.position.copy(at);m.root.rotation.y=yaw;m.root.scale.setScalar(room.half<2&&n>1?.72:.84);if(s.clothes)m.dress(s.clothes)
   const old=shown.get(String(i))
   shown.set(String(i),{model:m,at,yaw,reach:old?.reach??0,seat:s})
   const tag=document.createElement('div');tag.className='ct-name'+(s.active?' current':'');tag.textContent=s.name;const small=document.createElement('small');small.textContent=s.note;tag.append(small)
   corner.set(at.x+(room.half<2?0:n===3?.74:.98),room.half<2?n>1?1.3:1.5:.98,at.z).project(camera)
   tag.style.left=T.MathUtils.clamp((corner.x*.5+.5)*width,62,width-62)+'px';tag.style.top=Math.max(insets.top+46,(.5-corner.y*.5)*height)+'px';names.append(tag)
  }
  for(let i=n;shown.delete(String(i));i++);
  for(const [id,m] of seated)m.root.visible=used.has(id)
 }
 function draw(time:number){
  raf=requestAnimationFrame(draw)
  if(!model||document.hidden)return
  const now=time/1000
  if(measure()){seats();place()}
  if(gathering&&now>gathering){gathering=0;place()}
  let moving=!!drag||gathering>now
  const here=pose()
  for(const b of bodies.values()){
   if(b.time&&now<b.start+b.time)moving=true
   const t=current(b,now,here);b.mesh.position.copy(here.p);b.mesh.quaternion.copy(here.q);b.mesh.scale.setScalar(here.s)
   if(b.held)b.mesh.scale.z=here.s*.25
   if(b.mesh.userData.tall){b.mesh.scale.z=here.s*b.mesh.userData.tall;b.mesh.position.y+=thick*here.s*b.mesh.userData.tall/2}
   if(t>=1&&b.time)b.time=0
  }
  // Breathing friends need fewer frames than a card in flight.
  const gap=slow?(moving?0:.4):moving||dirty?0:1/24
  if(now-painted<gap)return
  painted=now;dirty=false
  for(const s of shown.values()){
   const playing=s.seat.active?1:0
   s.reach+=((s.seat.lift?.length?1:0)*.7-s.reach)*Math.min(1,Math.max(.03,now-last)*6)
   s.model.pose(now,s.seat.empty?-1:1,playing*.12*Math.sin(now*.9),.1+.05*playing*Math.sin(now*1.7),s.reach)
  }
  last=now
  const renderer=previewRenderer(),began=performance.now()
  if(renderer instanceof T.WebGLRenderer){renderer.shadowMap.enabled=!slow;renderer.shadowMap.type=T.PCFSoftShadowMap;parlor.key.castShadow=!slow}
  if(renderer.domElement.width!==canvas.width||renderer.domElement.height!==canvas.height)renderer.setSize(canvas.width,canvas.height,false)
  renderer.render(scene,camera);paint.drawImage(renderer.domElement,0,0)
  cost+=((performance.now()-began)-cost)*.12
  if(!slow&&cost>38){slow=true;width=0}
 }
 return {
  element:box,
  show(next:TableModel,space?:{top:number,bottom:number,side:number}){
   if(space)insets=space
   if(next.game!==gameName){gameName=next.game;order=[];mix=0;for(const b of bodies.values())scene.remove(b.mesh);bodies.clear()}
   const old=model;model=next
   if(old?.over!==next.over)width=0
   order=arrange(order,next.cards.filter(c=>'hand'in c.at).map(c=>c.key))
   measure();seats()
   // A friend who just mixed their hand is seen doing it.
   next.seats.forEach((s,i)=>{if(old&&s.mix!==undefined&&old.seats[i]?.mix!==undefined&&s.mix!==old.seats[i]!.mix)for(const c of next.cards)if('slot'in c.at&&c.at.seat===i){const b=bodies.get('c/'+c.key);if(b){const mid=seatPose(i,0,1,false,false);mid.p.y+=loose(c.key+s.mix,.12);b.from=mid;b.to=mid;b.time=0}}})
   place();look();if(!raf)raf=requestAnimationFrame(draw)
  },
  shuffle(){if(order.length<2)return;order=mixed(order);mix++;gathering=calm?0:clock()+.34;place();look()},
  sort(compare:(a:string,b:string)=>number){order=order.slice().sort(compare);place();look()},
  order:()=>order.slice(),
  gestureChanged(edit:(seats:TableSeat[])=>void){if(model){const next={...model,seats:model.seats.map(s=>({...s}))};edit(next.seats);this.show(next)}},
  stop(){
   cancelAnimationFrame(raf);raf=0;hover='';drag=undefined;model=undefined
   // The next round builds its own room; hand this one's GPU memory back.
   scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
   parlor.key.shadow.map?.dispose();parlor.key.shadow.map=null
   const renderer=previewRenderer();if(renderer instanceof T.WebGLRenderer)renderer.shadowMap.enabled=false
  },
  stats:()=>({moving:[...bodies.values()].some(b=>b.time>0),cost,slow,bodies:bodies.size})
 }
}
export type CardTable3d=ReturnType<typeof cardTable3d>
