import * as T from 'three'
import {previewRenderer} from '../../draw/preview-stage.ts'
import {placeTags} from './name-tags.ts'
import {cardAtlas,type Deck} from '../art/card-atlas.ts'
import {cardGeometry,crownShape,halo,haloShape,shaded,thick} from './card-mesh.ts'
import {chipGeometry,chipMaterial,chipThick} from './gem-chip.ts'
import {cardSize,heldFan,loose,roomFor,type Room,type Spot} from './card-layout.ts'
import {riffle,wave} from './riffle.ts'
import {mostTurn,seatPlace,turnTo} from './seat-places.ts'
import {tableCss} from './table-css.ts'
import {tableGaze} from './table-gaze.ts'
import {current,launch,pose,same,type Body,type Pose} from './table-body.ts'
import {script} from './table-acts.ts'
import {turnLight} from './turn-light.ts'
import {slapSound} from './card-sound.ts'
import {cardParlor} from './card-parlor.ts'
import {sitter,sitterKey,type Clothes,type SeatedModel,type Sitter} from './card-seats.ts'
import {arrange,mixed,moved} from '../../../world/cards/deck/card-gesture.ts'

// One first-person table for every card game. A game describes where things
// are; this module owns the scene, the motion and the touchable buttons that
// lie exactly over what is drawn.
type Act={label:string,pick?:()=>void,mark?:Record<string,string>,pressed?:boolean}
export type TableCard=Partial<Act>&{key:string,deck:Deck,face?:string,
 at:{hand:true}|{seat:number,slot:number,of:number}|Spot,glow?:boolean,
 // Not playable right now, so it steps back beside the ones that are.
 dim?:boolean,
 // The one card of a pile that counts: outlined in red.
 top?:boolean,toss?:()=>void,badge?:string}
export type TableSeat={who:Sitter,name:string,note:string,active:boolean,clothes?:Clothes,lift?:number[],mix?:number,offer?:boolean,empty?:boolean,
 // What this friend just did, and whether everyone waits for them now.
 say?:string,thinks?:boolean}
export type TableStack={key:string,deck:Deck,face?:string,count:number,x:number,z:number,size?:number,glow?:boolean}&Partial<Act>
export type TableGem={key:string,color:number,x:number,z:number,y?:number,tall?:number,lines?:number,size?:number,badge?:string}&Partial<Act>
export type TableModel={game:string,seats:TableSeat[],cards:TableCard[],stacks?:TableStack[],gems?:TableGem[],
 // A smaller hand where the cloth in front of me is busy.
 low?:boolean,
 // Cards that appear out of nowhere come from here: a seat's fan or a stack.
 from?:{seat:number}|{stack:string}|{hand:true},
 // Who made the move that led here (-1 is me). A new id is acted out once.
 did?:{seat:number,id:string},mine?:boolean,
 // The chair changed hands: whatever is new was already lying there.
 snap?:boolean,
 // Lean over the table when what matters lies flat on it.
 over?:boolean}
export type HandLook={order:string[],lift:number[],mix:number}

const flat=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),flip=new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI,0))
const up=new T.Vector3(0,1,0)
export function cardTable3d(host:HTMLElement,onLook:(look:HandLook)=>void=()=>{}){
 const box=document.createElement('div');box.className='ct'
 box.innerHTML='<style>'+tableCss+'</style><canvas aria-hidden="true"></canvas><div class="ct-names" aria-hidden="true"></div><div class="ct-keys"></div>'
 host.prepend(box)
 const canvas=box.querySelector('canvas')!,paint=canvas.getContext('2d')!,keys=box.querySelector<HTMLElement>('.ct-keys')!,names=box.querySelector<HTMLElement>('.ct-names')!
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,30),parlor=cardParlor(scene),glow=turnLight(scene)
 const eyeSpace=new T.Matrix4(),eyeTurn=new T.Quaternion(),bodies=new Map<string,Body>(),buttons=new Map<string,HTMLButtonElement>()
 const seated=new Map<string,SeatedModel>(),shown=new Map<string,{model:SeatedModel,at:T.Vector3,yaw:number,reach:number,seat:TableSeat,tag:HTMLElement}>()
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let model:TableModel|undefined,room:Room={half:0},order:string[]=[],mix=0,hover='',drag:{key:string,x:number,y:number,moved:boolean,wx:number,wy:number}|undefined
 let raf=0,width=0,height=0,ratio=1,slow=false,cost=0,painted=0,dirty=true,gathering=0,insets={top:64,bottom:96,side:0},gameName='',last=0,jolt=0,acted='',settles=0
 const clock=()=>performance.now()/1000
 const gaze=tableGaze(box,()=>{dirty=true},calm)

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
  eyeSpace.copy(camera.matrixWorld);eyeTurn.copy(camera.quaternion);face()
 }
 // My hand stays in front of my chest; only the eyes travel.
 function face(){camera.quaternion.setFromAxisAngle(up,gaze.yaw()).multiply(eyeTurn);camera.updateMatrixWorld(true);dirty=true}
 const depth=1.62,scratch=new T.Vector3()
 function view(){const hh=Math.tan(camera.fov*Math.PI/360)*depth;return {hh,hw:hh*camera.aspect,px:2*hh/height}}
 function handSize(){const {hh,px}=view(),tall=width/height<.95;return Math.min(hh*(tall?.38:.46),px*(tall?150:model?.low?138:172))}
 function handPose(i:number,n:number,raised:boolean,key:string):Pose{
  const {hh,hw,px}=view(),h=handSize(),reach=Math.max(.2,(width<700?27:30)*px/h),{cards}=heldFan(n,Math.min(hw*1.88-insets.side*2*px,h*8)/h,reach),c=cards[i]!
  const out=pose(),lift=raised?.2:hover===key?.07:0
  out.p.set(c.x*h,-hh+insets.bottom*px+h*.54+(c.y+lift)*h,-depth+c.depth*.0035+(raised?.006:0))
  if(gathering>clock()){out.p.x=loose(key,.05)*h;out.p.y=-hh+insets.bottom*px+h*.75;out.q.setFromEuler(new T.Euler(0,0,loose(key,.12)))}
  else out.q.setFromEuler(new T.Euler(-.05,0,c.tilt))
  out.p.applyMatrix4(eyeSpace);out.q.premultiply(eyeTurn);out.s=h/cardSize.h
  return out
 }
 function seatPose(s:number,slot:number,of:number,raised:boolean,offer:boolean,near={lift:0,push:0}):Pose{
  const seat=shown.get(String(s))!,out=pose(),two=offer&&of>10&&room.half<2,per=two?Math.ceil(of/2):of,row=two?Math.floor(slot/per):0
  const size=Math.min(per,of-row*per),k=slot-row*per-(size-1)/2,u=size<2?0:k/((size-1)/2)
  const open=offer?Math.min(.27,(room.half*1.72)/Math.max(1,size)):Math.min(.105,.86/Math.max(1,size)),scale=offer?.62:.52
  const turn=-u*(offer?.16:.42)*Math.min(1,size/6)
  out.p.set(k*open+near.push,(offer?.14:0)-(offer?.05:.09)*u*u+(raised?.17:near.lift)+(two?(.5-row)*.36:0),(offer?.34:0)+slot*.006)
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
  if('slot'in c.at){const seat=model!.seats[c.at.seat]!;return seatPose(c.at.seat,c.at.slot,c.at.of,!!seat.lift?.includes(c.at.slot),!!seat.offer,wave(model!.cards,hover,c.at))}
  return tablePose(c.at)
 }
 function send(b:Body,to:Pose,now:number,quick=false,delay=0,laid?:number){
  if(launch(b,to,now,{quick,delay,calm,...(laid?{laid}:{})}))dirty=true
 }
 function entry(from:TableModel['from']):Pose{
  if(from&&'seat'in from&&shown.has(String(from.seat)))return seatPose(from.seat,0,1,true,false)
  if(from&&'hand'in from)return (()=>{const p=pose();p.p.set(0,-.5,-depth).applyMatrix4(eyeSpace);p.q.copy(eyeTurn);p.s=.4;return p})()
  const stack=model?.stacks?.find(s=>!from||!('stack'in from)||s.key===from.stack)
  return stack?tablePose({x:stack.x,z:stack.z,y:stack.count*thick*.55+.05,size:stack.size??1}):tablePose({x:-room.half*.4,z:-.3})
 }
 // A chip in someone's hands was lifted off the bank's column of its colour.
 function taken(g:TableGem,at:Pose){
  const bank=model!.gems!.find(o=>o.key.startsWith('bank')&&o.color===g.color);if(model!.snap||!bank||bank===g)return at
  const from=pose();from.p.set(bank.x,.2,bank.z);from.q.copy(at.q);from.s=at.s;return from
 }
 function light(mesh:T.Object3D,on:boolean,side=1,shape=haloShape){
  let ring=mesh.children[0]
  if(on&&!ring){ring=new T.Mesh(haloShape,halo);ring.position.z=side*thick*.7;mesh.add(ring)}
  if(ring){ring.visible=on;(ring as T.Mesh).geometry=shape}
 }
 function place(){
  if(!model)return
  const now=clock(),did=model.did&&model.did.id!==acted?model.did:undefined,play=script(model,bodies,did?.seat,calm);let delay=play.wait
  if(did){acted=did.id;settles=now+play.end}
  const alive=new Set<string>()
  const add=(key:string,make:()=>T.Object3D,to:Pose,held:boolean,quick:boolean,start?:Pose)=>{
   alive.add(key);let b=bodies.get(key);const step=play.steps.get(key.slice(2)),stop=step?.via&&{...step.via,p:step.via.p.clone().setY(step.via.p.y+.02)},goes=stop??to
   if(!b){
    const from=start??(model!.snap?to:entry(step?.pack?undefined:model!.from));b={mesh:make(),from,to:from,start:now,time:0,hop:0,held}
    scene.add(b.mesh);bodies.set(key,b);send(b,goes,now,false,calm?0:step?.wait??delay,step?.laid);b.slap=!!step?.laid;if(!step)delay+=.045
   }else{
    // From my fingers straight down onto the cloth.
    const down=b.held&&!held&&to.p.y<.4
    if(down)b.slap=true
    send(b,goes,now,quick,b.time?0:step?.wait??0,step?.laid)
   }
   if(stop&&!same(b.to,to)&&!b.next)b.next={to,at:now+play.end-.3}
   b.held=held;return b
  }
  for(const c of model.cards){
   const held='hand'in c.at
   const b=add('c/'+c.key,()=>{const m=new T.Mesh(cardGeometry(c.deck,c.face),cardAtlas(c.deck).material);void cardAtlas(c.deck).ready.then(()=>{dirty=true});m.receiveShadow=true;return m},goal(c),held,(held&&bodies.get('c/'+c.key)?.held===true)||hover===c.key)
   const mesh=b.mesh as T.Mesh;mesh.geometry=cardGeometry(c.deck,c.face);mesh.material=c.dim?shaded(c.deck):cardAtlas(c.deck).material;mesh.castShadow=!held
   light(mesh,!!c.glow||!!c.top,1,c.top?crownShape:haloShape)
  }
  for(const s of model.stacks??[]){
   if(!s.count){continue}
   const at=tablePose({x:s.x,z:s.z,size:s.size??1,up:!!s.face}),b=add('s/'+s.key,()=>{const m=new T.Mesh(cardGeometry(s.deck,s.face),cardAtlas(s.deck).material);m.castShadow=m.receiveShadow=true;return m},at,false,true,at)
   // A stack is one thick card: its height tells how many are left.
   b.mesh.userData.tall=Math.max(1,s.count*.62);light(b.mesh,!!s.glow,s.face?1:-1)
  }
  for(const g of model.gems??[]){
   const size=g.size??.1,at=pose();at.p.set(g.x+loose(g.key,size*.05),.024+chipThick*size/2+(g.y??0),g.z+loose('z'+g.key,size*.05));at.q.setFromAxisAngle(up,loose(g.key,1.5));at.s=size
   add('g/'+g.key,()=>{const m=new T.Mesh(chipGeometry(g.color),chipMaterial());m.castShadow=m.receiveShadow=true;return m},at,false,false,taken(g,at))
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
  else if(act.mark&&'take'in act.mark)riffle(b,{at:(x,y)=>nearest(x,y),point,box})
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
  for(const g of model.gems??[])if(g.pick||g.badge){const p=pose(),w=(g.size??.1)*2.12*((g.lines??1)-1);p.p.set(g.x+w/2,(g.tall??.1)/2,g.z);p.q.copy(camera.quaternion);p.s=1;add('gem-'+g.key,g,p,70,false,(g.size??.1)*2.3+w,(g.size??.1)*1.6+(g.tall??0))}
  for(const [id,b] of buttons)if(!live.has(id)){if(hover===id)hover='';b.remove();buttons.delete(id)}
  // Reading order follows the hand as it is arranged, not as it was dealt.
  const wanted=order.filter(k=>buttons.has(k)).map(k=>buttons.get(k)!)
  if(wanted.some((b,i)=>keys.children[keys.children.length-wanted.length+i]!==b)&&!wanted.includes(document.activeElement as HTMLButtonElement)&&!drag)keys.append(...wanted)
 }
 // The card of the offered fan that lies under a sliding finger.
 function nearest(x:number,y:number){
  const r=box.getBoundingClientRect();let best='',near=70
  for(const [id,b] of buttons)if('take'in b.dataset){const q=b.getBoundingClientRect(),d=Math.hypot(x-r.left-(q.left-r.left+Math.min(q.width,26)/2),Math.max(0,q.top-y,y-q.bottom)*.8);if(d<near){near=d;best=id}}
  return best?{id:best,pick:()=>model?.cards.find(c=>c.key===best)?.pick?.()}:undefined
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
   const to=pose(),h=handSize();to.p.set((e.clientX-r.left-width/2)*px,hh-(e.clientY-r.top)*px,-depth+.2).applyMatrix4(eyeSpace);to.q.setFromEuler(new T.Euler(0,0,T.MathUtils.clamp(-dx*.001,-.2,.2))).premultiply(eyeTurn);to.s=h/cardSize.h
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
  const places=model.seats.map((_,i)=>seatPlace(i,n,room.half))
  for(const [i,s] of model.seats.entries()){
   const id=sitterKey(s.who)+(model.seats.slice(0,i).some(o=>sitterKey(o.who)===sitterKey(s.who))?'-'+i:'')
   let m=seated.get(id);if(!m){m=sitter(scene,s.who);seated.set(id,m);m.root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})}
   used.add(id)
   const {x,z,yaw,scale}=places[i]!,at=new T.Vector3(x,0,z)
   m.root.position.copy(at);m.root.rotation.y=yaw;m.root.scale.setScalar(scale);if(s.clothes)m.dress(s.clothes)
   const tag=document.createElement('div');tag.className='ct-name'+(s.active?' current':'')+(s.thinks?' thinks':'');tag.textContent=s.name;const small=document.createElement('small');small.textContent=s.note;tag.append(small);if(s.say){const said=document.createElement('em');said.textContent=s.say;tag.append(said)}names.append(tag)
   shown.set(String(i),{model:m,at,yaw,reach:shown.get(String(i))?.reach??0,seat:s,tag})
  }
  const on=model.seats.findIndex(s=>s.active);glow.aim(on>=0?places[on]:model.mine?{x:0,z:1}:undefined,room.half)
  const eye=camera.position,offered=model.seats.findIndex(s=>s.offer),turn=offered<0?0:turnTo(places[offered]!,eye)
  gaze.limits(mostTurn(places,eye),Math.abs(turn)>.42?turn*(room.half>2?.5:.62):0);tags()
  for(let i=n;shown.delete(String(i));i++);
  for(const [id,m] of seated)m.root.visible=used.has(id)
 }
 const tags=()=>placeTags(shown.values(),camera,{width,height,top:insets.top,near:room.half<2,over:!!model?.over})
 function draw(time:number){
  raf=requestAnimationFrame(draw)
  if(!model||document.hidden)return
  const now=time/1000
  if(measure()){seats();place()}
  if(gathering&&now>gathering){gathering=0;place()}
  const turning=gaze.step(Math.min(.1,Math.max(0,now-last)));if(turning){face();tags();buttonsFor()}
  let moving=!!drag||gathering>now||turning
  const here=pose()
  for(const b of bodies.values()){
   if(b.time&&now<b.start+b.time)moving=true
   const t=current(b,now,here);b.mesh.position.copy(here.p);b.mesh.quaternion.copy(here.q);b.mesh.scale.setScalar(here.s)
   if(b.held)b.mesh.scale.z=here.s*.25
   if(b.mesh.userData.tall){b.mesh.scale.z=here.s*b.mesh.userData.tall;b.mesh.position.y+=thick*here.s*b.mesh.userData.tall/2}
   if(t>=1&&b.time){b.time=0;if(b.slap){b.slap=false;jolt=calm?0:now;slapSound()}const n=b.next;if(n){b.next=undefined;send(b,n.to,now,false,n.at-now)}}
  }
  if(glow.step(Math.min(.1,Math.max(0,now-last)),now,calm))moving=true
  // Breathing friends need fewer frames than a card in flight.
  const gap=slow?(moving?0:.4):moving||dirty?0:1/24
  if(now-painted<gap)return
  painted=now;dirty=false
  halo.opacity=calm?.95:.8+.2*Math.sin(now*3.1)
  const knock=Math.max(0,1-(now-jolt)/.22);camera.position.y=eyeSpace.elements[13]!-.035*knock*Math.sin(knock*9)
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
   if(next.game!==gameName){gameName=next.game;order=[];mix=0;acted='';gaze.reset();for(const b of bodies.values())scene.remove(b.mesh);bodies.clear()}
   const old=model;model=next
   if(old?.over!==next.over)width=0
   order=arrange(order,next.cards.filter(c=>'hand'in c.at).map(c=>c.key))
   measure();seats()
   // A friend who just mixed their hand is seen doing it.
   next.seats.forEach((s,i)=>{if(old&&s.mix!==undefined&&old.seats[i]?.mix!==undefined&&s.mix!==old.seats[i]!.mix)for(const c of next.cards)if('slot'in c.at&&c.at.seat===i){const b=bodies.get('c/'+c.key);if(b){const mid=seatPose(i,0,1,false,false);mid.p.y+=loose(c.key+s.mix,.12);b.from=mid;b.to=mid;b.time=0}}})
   place();look();if(!raf)raf=requestAnimationFrame(draw)
   // Seconds until this move has been fully seen.
   return Math.max(0,settles-clock())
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
