import * as T from 'three'
import {performanceAt,skillClock,skillDuration,skillFor,skillSpot,type Trick} from '../../world/pets/pet-skills.ts'
import type {Floor} from '../../world/park/parade.ts'
import {petNames,type PetId} from '../../world/pets/pet-looks.ts'
import type {petTeams} from './pet-teams.ts'

type Seat=0|1
type Team=ReturnType<typeof petTeams>
type Actor=ReturnType<Team['model']>
const {sin,cos,PI}=Math
const tau=2*PI
const inks:Record<Trick,number[]>={
 love:[0xff507d,0xff9a9d,0xff699c],roar:[0xff781a,0xffcf3c,0xfff1a1],spin:[0xff8abe,0xa28bff,0x4edeca],
 stars:[0xffca37,0xfff099,0xff9028],bloom:[0xf86381,0xffda38,0xff9f40],song:[0x19cfa9,0xff6387,0x7651d2],
 fire:[0xff5212,0xffa628,0xffed84],comet:[0x6963ff,0x00c8ff,0xe2ffff]
}
function charm(kind:Trick){
 if(kind==='roar')return new T.TorusGeometry(.84,.056,7,38)
 const s=new T.Shape()
 if(kind==='love'){
  s.moveTo(0,-.83)
  s.bezierCurveTo(-1.91,.36,-.5,1.38,0,.57)
  s.bezierCurveTo(.5,1.38,1.91,.36,0,-.83)
 }else if(kind==='bloom'){
  s.moveTo(0,.47)
  for(let i=0;i<5;i++){
   const a=i*tau/5,b=a+tau/5
   s.bezierCurveTo(sin(a)*1.1,cos(a)*1.1,sin(b)*1.1,cos(b)*1.1,sin(b)*.47,cos(b)*.47)
  }
 }else if(kind==='song'){
  s.moveTo(-.36,-.29)
  s.bezierCurveTo(-1,-.22,-1.13,-1.06,-.3,-.86)
  s.quadraticCurveTo(-.1,-.79,-.1,-.51)
  s.lineTo(-.1,.41);s.lineTo(.5,.53);s.lineTo(.5,-.12)
  s.bezierCurveTo(-.18,-.03,-.26,-.87,.56,-.68)
  s.quadraticCurveTo(.78,-.61,.78,-.33)
  s.lineTo(.78,.96);s.lineTo(-.36,.74)
 }else{
  for(let i=0;i<10;i++){
   const a=i*PI/5,r=i%2?.48:.93
   if(i)s.lineTo(sin(a)*r,cos(a)*r)
   else s.moveTo(0,r)
  }
 }
 s.closePath()
 return new T.ExtrudeGeometry(s,{depth:.085,bevelSize:.04,bevelThickness:.055,bevelSegments:2,curveSegments:8})
}

// The warm shell and pale core share a moving, tapered cross-section.
// Anchor both to the smile so a flying or costumed dragon still breathes from its mouth.
function breath(parent:T.Group,colors:number[]){
 const mouth=parent.getObjectByName('fang')!.parent!
 const fire=new T.Group()
 fire.name='dragon-fire'
 fire.position.set(0,-.144,.43)
 mouth.add(fire)
 const n=29,rows=23
 function tongue(core:boolean){
  const geo=new T.BufferGeometry(),index:number[]=[],dye:number[]=[]
  const p=new T.BufferAttribute(new Float32Array(n*rows*3),3).setUsage(T.DynamicDrawUsage)
  for(let i=0;i<rows;i++){
   const c=new T.Color(colors[core?2:1]).lerp(new T.Color(colors[core?1:0]),i/(rows-1))
   for(let j=0;j<n;j++){
    dye.push(c.r,c.g,c.b)
    const k=i*n+j,l=i*n+(j+1)%n
    if(i)index.push(k-n,l-n,k,k,l-n,l)
   }
  }
  geo.setIndex(index)
  geo.setAttribute('position',p)
  geo.setAttribute('color',new T.Float32BufferAttribute(dye,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
   transparent:!core,opacity:core?1:.56,depthWrite:core,toneMapped:false}))
  mesh.frustumCulled=false
  fire.add(mesh)
  return (age:number)=>{
   for(let i=0;i<rows;i++){
    const u=i/(rows-1),pulse=age*15-u*12
    const r=(.045+.54*Math.pow(u,1.16))*(1-u**3.7)*(core?.59:1)
    for(let j=0;j<n;j++){
     const a=tau*j/n+u*1.9
     const tongue=.5+.5*cos(5*a+u*3-age*5)
     const radius=r*(1+.16*sin(pulse+3*a)+.09*cos(5*a-pulse*1.3)+.4*u*tongue)
     p.setXYZ(i*n+j,radius*cos(a)+.056*u*sin(pulse),
      radius*sin(a)+u*u*(.24+.069*cos(pulse)),u*(core?1.75:2.11)+u**2*(.56*tongue-.27)+u*.085*cos(pulse+3*a))
    }
   }
   p.needsUpdate=true
  }
 }
 const shell=tongue(false),core=tongue(true)
 return {fire,animate:(age:number,power:number)=>{
  fire.visible=power>0
  if(!fire.visible)return
  fire.scale.setScalar(power)
  shell(age);core(age)
 }}
}
function ribbons(root:T.Group,colors:number[]){
 const curve=new T.CatmullRomCurve3(Array.from({length:29},(_,i)=>{
  const u=i/28,a=tau*1.15*u,r=.72+.24*sin(u*PI)
  return new T.Vector3(sin(a)*r,.16+1.57*u,cos(a)*r)
 }))
 const tube=new T.TubeGeometry(curve,46,.048,7)
 const band=new T.Group()
 root.add(band)
 for(let i=0;i<3;i++){
  const ribbon=new T.Mesh(tube,new T.MeshBasicMaterial({color:colors[i]!}))
  ribbon.rotation.y=tau*i/3
  band.add(ribbon)
 }
 return band
}
function specialEffects(root:T.Group,kind:Trick){
 const colors=inks[kind]
 const effects=new T.Group()
 effects.name='pet-skill'
 root.add(effects)
 const blaze=kind==='fire'||kind==='comet'?breath(root,colors):undefined
 const candy=kind==='spin'?ribbons(effects,colors):undefined
 const count=blaze?18:kind==='roar'?3:kind==='song'?6:9
 const bits=new T.InstancedMesh(charm(kind),new T.MeshBasicMaterial({toneMapped:false}),count)
 bits.frustumCulled=false
 bits.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count;i++)bits.setColorAt(i,new T.Color(colors[i%colors.length]))
 const plate=new T.Object3D(),anchor=blaze?.fire??effects
 anchor.add(bits)
 function animate(t:number,power:number){
  effects.visible=power>0
  blaze?.animate(t,power)
  if(!effects.visible)return
  if(candy){
   candy.rotation.y=t*6
   candy.scale.setScalar(power)
  }
  const materialScale=blaze?1:power
  for(let i=0;i<count;i++){
   const a=tau*i/count,u=(t*.89+i*.618)%1,w=sin(u*PI)
   const side=i%2?1:-1
   let scale=.2
   plate.rotation.set(-.42,-.2,.2*sin(a+t*3))
   if(blaze){
    const f=(t*1.45+i*.62)%1
    plate.position.set(cos(a)*f*.78,f*f*.56+sin(a)*f*.8,.24+2.68*f)
    scale=.088*sin(PI*f);plate.rotation.z=t*5+i
   }else if(kind==='love'){
    plate.position.set(.93*sin(a)*(1-.28*u),.6+u*1.94,.49+.21*cos(a))
    scale=(i%3===0?.31:.19)*w
   }else if(kind==='roar'){
    const f=(t*1.21+i/3)%1
    plate.position.set(0,.88+.33*f,.57+1.09*f)
    plate.rotation.x=-.31
    scale=.28+.79*f
   }else if(kind==='bloom'){
    const rise=Math.sin(PI*((t*.58+i/count)%1))
    plate.position.set(1.03*sin(a),.12+rise*.44,1.03*cos(a))
    plate.rotation.set(-1.08,.18*cos(a),a+t*2.3)
    scale=.12+.17*rise
   }else if(kind==='song'){
    plate.position.set(side*(.51+.72*u),.64+1.54*u+.11*sin(9*t+i),.28)
    plate.rotation.z=side*.3+.14*sin(7*t+i)
    scale=.23*w
   }else if(kind==='stars'){
    plate.position.set(1.34*cos(a)-.49*u,2.98-2.68*u,.41+.54*sin(a))
    scale=.28*w;plate.rotation.z=t*3+a
   }else{
    plate.position.set(1.07*cos(a+t*4),.45+1.77*u,1.07*sin(a+t*4))
    scale=.16*w;plate.rotation.z=t*3+a
   }
   plate.scale.setScalar(scale*materialScale)
   plate.updateMatrix()
   bits.setMatrixAt(i,plate.matrix)
  }
  bits.instanceMatrix.needsUpdate=true
 }
 return {animate,hide:()=>{effects.visible=false;if(blaze)blaze.fire.visible=false}}
}

const badges:Record<Trick,string>={
 love:'M16 28C-12 8 9 -1 16 10C23 -1 44 8 16 28Z',
 roar:'M4 19L12 14L6 6L17 10L23 3L22 13L30 15L21 20L24 29L15 23L8 28L10 20Z',
 spin:'M16 2C33 2 35 28 16 29C-2 29 1 6 16 7C27 7 27 23 16 23C9 23 9 13 16 13C12 18 21 20 21 15C21 7 6 8 7 19C10 32 34 21 23 8Z',
 stars:'M16 2L20 11L30 12L22 19L25 29L16 23L7 29L10 19L2 12L12 11Z',
 bloom:'M16 8C6 -5 0 12 8 16C-4 27 12 32 16 24C24 35 35 21 24 16C34 7 20 -1 16 8Z',
 song:'M9 19V6L27 3V22C26 31 12 26 21 19H24V10L13 12V24C10 34 -3 25 5 20Z',
 fire:'M16 30Q-1 27 9 10L13 15Q18 7 14 2Q27 5 23 17L28 14Q32 28 16 30Z',
 comet:'M27 3L25 15C34 32 2 35 4 19Q6 10 27 3Z'
}
type Active={
 seat:Seat,id:PetId,actor:Actor,kind:Trick,start:number,last:number,fx:ReturnType<typeof specialEffects>
}
export function petSkills(team:Team,active:()=>Seat,staying:(root:T.Group)=>boolean,
 notice:(text:string)=>void,now:()=>number){
 const clock=skillClock(),cache=new WeakMap<T.Group,ReturnType<typeof specialEffects>>()
 const stage=new T.Object3D()
 let queued:{seat:Seat,id:PetId}|undefined,current:Active|undefined
 function unavailable(seat:Seat,id:PetId){
  if(seat!==active()||!skillFor(seat,id))return '내 펫을 골라 줘!'
  const {root}=team.model(seat,id)
  if(staying(root))return '유치원에서 먼저 데려와 줘!'
  if(!root.visible)return id==='plaza'?'광장 복슬이는 본섬에 있어!':'함께 산책할 때 할 수 있어!'
  const t=now(),wait=clock.wait(seat,id,t)
  if(wait)return wait+'초 뒤에 다시 할 수 있어!'
  if(queued||current||clock.busy(t))return '친구가 재주를 부리는 중이야!'
  return ''
 }
 function use(id:PetId){
  const seat=active(),reason=unavailable(seat,id)
  if(reason){notice(reason);return false}
  queued={seat,id}
  return true
 }
 function button(id:PetId,close?:()=>void){
  const b=document.createElement('button'),label=document.createElement('span')
  const seat=active(),skill=skillFor(seat,id)
  b.type='button'
  b.dataset.petSkill=id
  if(!skill){b.hidden=true;return b}
  const {kind,name}=skill
  b.style.cssText='grid-column:1/-1;flex-direction:row;justify-content:center;min-height:45px;padding:8px 10px;font-size:14px;line-height:1.3'
  b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#623c29" stroke-width="1.6" stroke-linejoin="round">'+
   '<path fill="#'+inks[kind][0]!.toString(16).padStart(6,'0')+'" d="'+badges[kind]+'"/>'+
   '<path fill="#fff6bc" stroke="none" d="M16 11L18 15L22 17L18 19L16 23L14 19L10 17L14 15Z"/></svg>'
  b.append(label)
  function update(){
   const reason=unavailable(seat,id)
   b.disabled=!!reason
   b.style.color=reason?'#685947':'#fffdf2'
   b.style.background=reason?'#e9e0cf':'#187960'
   label.textContent=reason?name+' · '+reason:name+' 보여 줘!'
   if(current||clock.wait(seat,id,now())||clock.busy(now())){
    window.setTimeout(()=>{if(b.isConnected&&b.closest('dialog[open]'))update()},300)
   }
  }
  b.onclick=()=>{
   if(seat!==active()||!use(id)){update();return}
   if(close)close()
   else b.closest('dialog')?.close()
  }
  update()
  return b
 }
 function finish(){
  if(!current)return
  current.fx.hide()
  const root=current.actor.root
  root.matrixAutoUpdate=true;delete root.userData.performing
  root.updateMatrix()
  current=undefined
  clock.cancel()
 }
 function tick(t:number,_dt:number,owner:T.Group,floor:Floor,allowed:boolean,maxStep=Infinity){
  // A long GPU stall must not swallow the entire effect on the next draw.
  if(current){
   current.start+=Math.max(0,t-current.last-maxStep)
   current.last=t
  }
  if(current&&t-current.start>=skillDuration)finish()
  const next=queued??current
  if(!next)return
  const {id,seat}=next
  queued=undefined
  const actor=team.model(seat,id),root=actor.root
  if(!allowed||seat!==active()||staying(root)||!root.visible){
   if(!current)notice('펫과 함께 걸을 때 재주를 볼 수 있어!')
   finish()
   return
  }
  const spot=skillSpot(owner.position,seat,floor)
  if(!spot){
   notice('조금 더 넓은 곳으로 가 볼까?')
   finish()
   return
  }
  if(!current){
   if(!clock.start(seat,id,t))return
   const {kind,name}=skillFor(seat,id)!
   const fx=cache.get(root)??specialEffects(root,kind)
   cache.set(root,fx)
   current={seat,id,actor,kind,start:t,last:t,fx}
   notice(petNames[id]+'의 '+name+'!')
  }
  const age=t-current.start,{pose,power,show}=performanceAt(current.kind,age)
  // Borrow only the displayed transform. The regular walk, collision position
  // and even the plaza pet's home coordinates remain authoritative underneath.
  stage.position.set(spot.x,spot.y,spot.z)
  const near=root.position.distanceToSquared(stage.position)<8
  if(near)stage.position.lerp(root.position,1-show)
  stage.scale.copy(root.scale).multiplyScalar(near?1:Math.max(.001,show))
  stage.rotation.y=spot.side*(id==='dragon'?.94:.18)
  stage.updateMatrix()
  root.matrixAutoUpdate=false;root.userData.performing=true
  root.matrix.copy(stage.matrix)
  root.matrixWorldNeedsUpdate=true
  // The trail already advanced the rig's gait and cooldowns this frame.
  actor.move(t,0,0,pose)
  current.fx.animate(age,power)
 }
 function view(t:number){
  if(!current)return
  const age=t-current.start
  const weight=T.MathUtils.smootherstep(age,0,.52)*(1-T.MathUtils.smootherstep(age,2.44,skillDuration))
  const aim=stage.position.clone()
  aim.y+=.92
  aim.z+=.34
  return {aim,weight,kind:current.kind,peak:age>=.87&&age<=2.1}
 }
 return {button,tick,use,view}
}
