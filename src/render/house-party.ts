import {seatRole} from './island-storage.ts'
import {guestStyle} from './guest-style.ts'
import * as T from 'three'
import type {neighborModel} from './neighbor-model.ts'
import {group,batch,oval,shape,box} from './toys.ts'
import {carve} from './carvings.ts'
import {friend} from './friends.ts'
import {contactShade} from './daylight.ts'
import {danceStep,dances,isDance,type Dance} from '../world/dance.ts'
import {playNames} from '../world/play.ts'
import {rosters,type PetId} from '../world/pet-looks.ts'
import {petModel} from './pet-model.ts'
import type {petTeams} from './pet-teams.ts'

type Host=ReturnType<typeof neighborModel>
const cream=0xfff7df,berry=0xff5286,gold=0xffc441,night=0x2a274e,mint=0x79f6ce
const themes=[
 [0x17a982,0xffdc93,0x8f5339],
 [0xd24d43,0xffb582,0x8f3f3b],
 [0x6e6ed2,0xb1f8f0,0x51437e],
 [0xf53e99,0xffcade,0xa6446b],
 [0x9965db,0xffe6c0,0x69507d]
] as const
const sides=[-1,1]
const ring=new T.TorusGeometry(1,.086,7,28)
const disc=new T.CylinderGeometry(1,1,1,24)
const mirror=new T.SphereGeometry(.337,18,12)
const strip=new T.BoxGeometry(.047,.096,.012)

function ballroom(scene:T.Scene,index:number){
 const [accent,wall,wood]=themes[index]!
 scene.background=new T.Color(wood)
 const room=group(scene)
 for(let i=0;i<34;i++)box(room,i%2?0xd88756:0xe19965,0,-.093,(i-7.5)*.47,12.1,.18,.465)
 box(room,wall,0,5.25,-3.49,12,10.5,.14)
 for(let i=-12;i<=12;i++){
  box(room,wood,i*.493,.54,-3.338,.477,1.097,.113)
  box(room,accent,i*.493,2.61,-3.413,.045,3.022,.044)
 }
 for(const h of [.14,1.128,4.317])box(room,h>1.2?wood:cream,0,h,-3.257,12,.111,.149)
 for(const k of sides){
  box(room,wall,k*6,5.25,4.36,.16,10.5,16)
  box(room,wood,k*5.931,.542,4.36,.17,1.13,16)
  const window=group(room,k*2.88,2.37,-3.24)
  box(window,wood,0,0,0,2.349,2.061,.19)
  for(const s of sides)for(const q of sides){
   box(window,night,s*.534,q*.456,.104,.982,.854,.07)
   for(let j=0;j<3;j++)carve('spark',window,cream,s*.534+.313*Math.cos(j*3+s),q*.456+.335*Math.sin(j*5+q),.147,.044,.057,.017)
  }
  box(window,cream,0,-1.066,.066,2.55,.131,.429)
  for(const s of sides){
   for(let j=-1;j<=1;j++)box(window,j?accent:wall,s*(1.027+j*.151),0,.254,.191,2.037,.194).rotation.z=-s*.118
   box(window,gold,1.062*s,-.271,.344,.53,.116,.221)
  }
  // Bookmatched speaker cabinets with flared cones.
  const sound=group(room,k*2.395,.733,-1.787)
  sound.rotation.y=-k*.33
  box(sound,wood,0,0,0,1.025,1.481,.88)
  box(sound,night,0,0,.426,.936,1.362,.111)
  for(const y of [-.206,.389]){
   const r=y<0?.322:.157
   shape(sound,ring,gold,0,y,.492,r,r,r)
   shape(sound,disc,0x564175,0,y,.495,r*.9,.076,r*.9).rotation.x=Math.PI/2
   oval(sound,accent,0,y,.53,r*.49,r*.49,r*.225)
  }
  for(let j=-1;j<=1;j++){
   const x=k*(3.85+j*.343),h=1.913+.4*Math.sin(j*4+k)
   box(room,cream,x,h*.5,.1,h*.008,h,.016)
   oval(room,[accent,cream,gold][j+1]!,x,h,.1,.322,.415,.322)
   oval(room,cream,x-.128,h+.135,.36,.041,.079,.034).rotation.z=-.37
   carve('pin',room,accent,x,h-.447,.1,.06,.08,.058)
  }
 }
 // A pleated loveseat and two piped cushions at the back of the dance floor.
 box(room,wood,0,.243,-2.347,3.395,.43,1.29)
 for(let j=-2;j<=2;j++)box(room,accent,j*.615,.856,-2.795,.609,1.043,.476)
 for(const k of sides){
  box(room,wall,k*.749,.548,-2.316,1.485,.231,1.106)
  box(room,accent,k*1.643,.646,-2.348,.339,.574,1.293)
  const pillow=group(room,k*.938,.943,-2.308)
  pillow.rotation.z=k*.219
  box(pillow,cream,0,0,0,.665,.618,.243)
  carve('roseHeart',pillow,accent,0,0,.14,.199,.163,.037)
 }
 const rug=[wood,cream,accent,wall]
 for(let i=0;i<4;i++)shape(room,disc,rug[i]!,0,.011+.011*i,.535,3.061-.147*i,.023,2.317-.131*i)
 for(let i=0;i<28;i++){
  const a=i*Math.PI/14
  carve(i%2?'spark':'roseHeart',room,cream,2.795*Math.sin(a),.051,.535+2.094*Math.cos(a),.096,.093,.018).rotation.x=-Math.PI/2
 }
 for(let j=-13;j<=13;j++){
  const x=j*.418,y=3.39+.039*x*x
  box(room,wood,x,y,-2.896,.447,.039,.042).rotation.z=.078*x
  carve(j%2?'pin':'roseHeart',room,[accent,cream,gold,berry,mint][(j+15)%5]!,x,y-.191,-2.892,.166,.193,.037).rotation.z=j%2?Math.PI:.088*x
 }
 for(const k of sides)for(let j=0;j<3;j++){
  const x=k*(.636+j*.45),h=2.66+.3*Math.sin(j*6.97+k)
  carve(j%2?'spark':'roseHeart',room,j===2?accent:cream,x,h,-3.175,.157,.18,.079)
 }
 box(room,wood,0,6.61,-.856,.032,7.18,.035)
 // A canopy above the garland remains visible on tall phones.
 for(let i=-11;i<=11;i++){
  box(room,i%2?wall:accent,i*.514,5.13,-2.95,.513,1.665,.166).rotation.x=-.54
  carve(i%2?'roseHeart':'spark',room,cream,i*.514,4.649,-2.493,.129,.125,.037)
 }
 for(let j=-3;j<=3;j++){
  const x=.409*j
  for(const s of sides)box(room,j%2?cream:accent,x,.013,3.39+s*.105,.25,.024,.25).rotation.y=.785
 }
 batch(room)
 const lamp=new T.PointLight(berry,11,6)
 lamp.position.set(-1.965,2.2,1.54)
 const light=new T.PointLight(mint,12,7)
 light.position.set(2.326,1.975,1.204)
 const key=new T.DirectionalLight(0xfff0d7,1.871)
 key.position.set(1,4,6)
 scene.add(lamp,light,key,new T.HemisphereLight(0xffffff,0xffdfdd,1.57))
 const tile=new T.MeshStandardMaterial({color:0xffebfa,metalness:.31,roughness:.16,flatShading:true})
 const sphere=new T.Mesh(mirror,tile)
 sphere.position.set(0,2.951,-.856)
 scene.add(sphere)
 const shine=group(scene,0,2.951,-.856)
 for(let i=0;i<14;i++){
  const a=i*2.4,y=.278*Math.sin(i*2.62),r=Math.sqrt(.347**2-y*y)
  carve('spark',shine,i%2?gold:cream,r*Math.sin(a),y,r*Math.cos(a),.066,.078,.022).rotation.y=a
 }
 batch(shine)
 return {tile,lights(t:number){
  const beat=.5+.5*Math.sin(t*6)
  lamp.intensity=4+6*beat;light.intensity=7+6*(1-beat)
  sphere.rotation.y=shine.rotation.y=t*1.759
  tile.color.setHSL((t*.195)%1,.58,.769)
 }}
}

function confetti(scene:T.Scene){
 const material=new T.MeshBasicMaterial()
 const mesh=new T.InstancedMesh(strip,material,124),part=new T.Object3D()
 mesh.frustumCulled=false
 for(let j=0;j<mesh.count;j++)mesh.setColorAt(j,new T.Color([cream,mint,gold,berry,0x98bcff][j%5]!))
 scene.add(mesh)
 return {material,draw(age:number){
  mesh.visible=age>=0&&age<2.65
  if(!mesh.visible)return
  for(let i=0;i<mesh.count;i++){
   const side=i%2?1:-1,phase=i*2.399
   const y=.55+age*(4.831+2.49*Math.cos(phase))-2.995*age*age
   const x=side*(2.221-age*(1.85+1.54*Math.sin(i*5)))+.098*Math.sin(phase+age*6)
   part.position.set(x,y,1.926+Math.cos(i)*age)
   part.rotation.set(age*5+i,age*7-i,phase+2.3*age)
   part.scale.setScalar(Math.max(0,Math.min(1,y*3)))
   part.updateMatrix();mesh.setMatrixAt(i,part.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }}
}

// A short, original two-voice phrase. Only create audio on an explicit tap.
function arrange(ctx:AudioContext){
 let at=ctx.currentTime,step=0
 const chime=[0,4,7,12,9,7,4,2,5,9,12,14,11,7,2,4]
 function note(t:number,pitch:number,gain:number){
  const osc=ctx.createOscillator(),amp=ctx.createGain()
  osc.type='triangle';osc.frequency.value=261.626*2**(pitch/12)
  amp.gain.setValueAtTime(.0001,t)
  amp.gain.exponentialRampToValueAtTime(gain,t+.025)
  amp.gain.exponentialRampToValueAtTime(.0001,t+.232)
  osc.connect(amp);amp.connect(ctx.destination);osc.start(t);osc.stop(t+.244)
 }
 return ()=>{
  at=Math.max(at,ctx.currentTime)
  while(at<ctx.currentTime+.204){
   note(at,chime[step%16]!,.079)
   if(step%2===0)note(at,[-12,-15,-7,-17][Math.floor(step/4)%4]!,.118)
   step++;at+=Math.PI/12
  }
 }
}

function release(root:T.Object3D){
 root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
}

type Dancer=ReturnType<typeof petModel>
function visit(host:Host,index:number,player:ReturnType<typeof friend>,pets:Dancer[]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,52)
 const hall=ballroom(scene,index),shower=confetti(scene)
 // Share the resident's current clothes, prop, and face without moving their island rig.
 const guest=host.root.clone(true)
 guest.visible=true
 guest.getObjectByName('contact-shade')?.removeFromParent()
 const body=guest.children[host.root.children.indexOf(host.body)]!
 const head=body.children[host.body.children.indexOf(host.head)]!
 const source=host.head.getObjectByName('neighbor-face')
 const face=head.getObjectByName('neighbor-face')
 const arms=[host.rightHand,host.leftHand].map(hand=>body.children[host.body.children.indexOf(hand.parent!)]!)
 const shoes=['sole-r','sole-l'].map(name=>guest.getObjectByName(name)!)
 const legs=guest.getObjectsByProperty('name','neighbor-leg').map(mesh=>mesh.parent!)
 const down=new T.Vector3(0,-1,0),bone=new T.Vector3()
 scene.add(guest,player.root)
 const shades=group(scene,0,.065,.584)
 for(const side of sides)contactShade(group(shades,side*1.041),1.55)()
 // These are independent fitting-room rigs, so a home visit cannot move
 // the outdoor followers, overwrite a costume or interrupt dragon care.
 const chorus=group(scene,0,.066,1.98)
 pets.forEach(({root},i)=>{
  const x=i-(pets.length-1)/2
  const spot=group(chorus,x*1.08,0,-Math.abs(x)*.22)
  spot.scale.setScalar(.7)
  spot.add(root)
  contactShade(spot,1.08)()
 })
 let previous=0
 return {draw(renderer:T.WebGLRenderer,t:number,dance:Dance|'',age:number){
  const view=renderer.domElement
  camera.aspect=view.width/Math.max(1,view.height)
  // Frame the front row above the controls even on short landscape screens.
  const z=Math.max(6.85,6.79/camera.aspect)
  camera.position.set(.175*Math.sin(t*.53),1.331+.232*z,z+.52)
  camera.lookAt(0,1.322-.32*Math.min(1,camera.aspect),.46);camera.updateProjectionMatrix()
  hall.lights(t);shower.draw(age)
  const d=dance?danceStep(dance,t,0):undefined
  const answer=dance?danceStep(dance,t,1):undefined
  guest.position.set(-1.041,.061+(d?.hop??0),.584)
  guest.rotation.set(0,.239+(d?.spin??0),0)
  body.position.set(d?.shift??0,d?.bob??0,0)
  body.rotation.set(0,d?.turn??0,d?.lean??0)
  head.rotation.set(-.096+(d?.nod??0),.104*Math.sin(t*2),d?-.65*d.lean:.046*Math.sin(t*3))
  if(source instanceof T.Mesh&&face instanceof T.Mesh)face.material=source.material
  arms.forEach((arm,i)=>{
   const s=i?1:-1,l=d?.limbs[i],foot=shoes[i]!,leg=legs[i]!
   arm.rotation.set(l?-.52*l.reach:-.14,0,s*(l?.78*l.open:.095))
   foot.position.set(s*(.116+.72*(l?.out??0)),.73*(l?.lift??0),.7*(l?.kick??0))
   foot.rotation.set(0,0,0)
   leg.position.set(.116*s+(d?.shift??0),.421+(d?.bob??0),0)
   bone.copy(foot.position).sub(leg.position);bone.y+=.113
   leg.scale.y=bone.length()/.308
   leg.quaternion.setFromUnitVectors(down,bone.normalize())
  })
  player.root.position.set(1.041,.061,.584);player.root.rotation.y=-.239
  player.animate(t,0,!!dance)
  player.play(dance,t,t,0,1)
  pets.forEach((pet,i)=>pet.move(t+.57*i,0,Math.min(.1,t-previous),answer))
  previous=t
  renderer.render(scene,camera)
 },dispose(){
  player.root.removeFromParent()
  for(const pet of pets)pet.root.removeFromParent()
  release(scene);scene.clear()
  hall.tile.dispose();shower.material.dispose()
 }}
}

const css=`
#neighborPanel.talking.houseParty[open]{width:100%;max-width:none;height:100%;max-height:none;background:transparent;box-shadow:none;padding:0;border:none;margin:0;inset:0;color:#fff9ec;border-radius:0;overflow:hidden}
#neighborPanel.houseParty::backdrop{background:linear-gradient(#260d3988,transparent 25%,transparent 70%,#290c3288)}
#neighborPanel.houseParty>:not(.partyLayer){display:none}
#neighborPanel .partyLayer{height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:max(14px,env(safe-area-inset-top)) 4vw max(16px,env(safe-area-inset-bottom))}
#neighborPanel .partyLayer>div{display:flex;align-items:center;gap:8px;justify-content:space-between}
#neighborPanel .partyLayer h2{font-size:clamp(18px,3.1vw,27px);text-shadow:0 2px 5px #310c46aa;margin:0}
#neighborPanel .partyLayer button{font-size:14px;font-weight:750;min-height:46px;background:#fff7dc;color:#67324e;box-shadow:0 3px 0 #45142c55}
#neighborPanel .partyLayer button[aria-pressed=true]{background:#a12a60;color:white}
#neighborPanel .partyLayer .partyDock{width:min(100%,426px);align-self:center;justify-content:center;display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#neighborPanel .partyDock button{grid-column:span 3;padding:5px 2px;font-size:clamp(12px,3.65vw,15px)}
#neighborPanel .partyDock button[data-dance]{grid-column:span 2}
#neighborPanel .partyDock small{display:block;font-weight:500;letter-spacing:0;color:inherit}
#neighborPanel .partyDock button:last-child{background:#ffdc69}
@media(max-height:550px) and (min-width:560px){#neighborPanel .partyLayer .partyDock{display:flex;width:100%}#neighborPanel .partyDock button{flex:1;min-width:0;min-height:42px}#neighborPanel .partyDock small{display:none}}
@media(max-height:400px){#neighborPanel .partyLayer{padding:5px 2vw 10px}#neighborPanel .partyLayer button{min-height:39px}}
`
export function houseParty(panel:HTMLDialogElement,companions:ReturnType<typeof petTeams>){
 const players=new Map<number,ReturnType<typeof friend>>()
 const performers=new Map<PetId,Dancer>()
 let layer:HTMLElement|undefined,host:Host|undefined,idx=0
 let room:ReturnType<typeof visit>|undefined
 let start=NaN,last=0,burst=-9,dancing:Dance|''=''
 let music:AudioContext|undefined,score:(()=>void)|undefined
 function mute(){
  score=undefined
  if(music)void music.close().catch(()=>{})
  music=undefined
 }
 function close(){
  if(!layer)return
  mute()
  room?.dispose();room=undefined;host=undefined
  panel.classList.remove('houseParty')
  panel.setAttribute('aria-labelledby','neighborName')
  layer.remove();layer=undefined
  if(panel.open)panel.querySelector<HTMLButtonElement>('.houseVisit')?.focus()
 }
 panel.addEventListener('cancel',e=>{
  if(layer){e.preventDefault();close()}
 })
 panel.addEventListener('close',()=>{if(!panel.open)close()})
 function enter(rig:Host,name:string,index:number){
  close();host=rig;idx=index
  dancing='';start=NaN;burst=-9;last=0
  panel.classList.add('houseParty')
  panel.setAttribute('aria-labelledby','partyTitle')
  layer=document.createElement('section')
  layer.className='partyLayer'
  layer.innerHTML='<style>'+css+'</style><div><h2 id="partyTitle"></h2><button class="leaveHouse">집 나가기</button></div>'+
   '<div class="partyDock"><button aria-pressed="false">음악 켜기</button><button>꽃가루 팡!</button></div>'
  layer.querySelector('h2')!.textContent=name+'의 홈 파티'
  const exit=layer.querySelector('button')!
  exit.onclick=close
  const buttons=layer.querySelectorAll<HTMLButtonElement>('.partyDock button')
  const listen=buttons[0]!,choices:HTMLButtonElement[]=[]
  for(const id of Object.keys(dances)){
   if(!isDance(id))continue
   const button=document.createElement('button')
   choices.push(button)
   button.dataset.dance=id
   button.innerHTML=playNames[id]+'<small>'+dances[id]+'</small>'
   button.setAttribute('aria-pressed','false')
   button.onclick=()=>{
    dancing=dancing===id?'':id
    for(const choice of choices){
     const style=choice.dataset.dance as Dance
     choice.setAttribute('aria-pressed',String(style===dancing))
     choice.querySelector('small')!.textContent=style===dancing?'춤 멈추기':dances[style]
    }
    if(dancing)burst=last
   }
   listen.before(button)
  }
  listen.onclick=()=>{
   if(music)mute()
   else try{
    music=new AudioContext()
    score=arrange(music)
    void music.resume().catch(()=>{mute();listen.textContent='음악 켜기';listen.setAttribute('aria-pressed','false')})
   }catch{mute();listen.textContent='음악 미지원';listen.disabled=true;return}
   listen.textContent=music?'음악 끄기':'음악 켜기'
   listen.setAttribute('aria-pressed',String(!!music))
  }
  buttons[1]!.onclick=()=>{burst=last}
  panel.append(layer)
  exit.focus()
 }
 function draw(renderer:T.WebGLRenderer,t:number,active:number){
  if(!panel.open||!layer||!host)return false
  if(!room){
   let player=players.get(active)
   if(!player){
    player=friend(new T.Scene(),!!active)
    const seat=seatRole(active)
    if(seat===2||seat===3)guestStyle(player.root,seat)
    players.set(active,player)
   }
   const seat=active?1:0
   const pets=rosters[seat].map(id=>{
    let pet=performers.get(id)
    if(!pet){
     pet=petModel(new T.Scene(),id)
     performers.set(id,pet)
    }
    pet.dress(companions.closets[seat].current(id))
    return pet
   })
   room=visit(host,idx,player,pets);start=t
  }
  last=t-start
  score?.()
  room.draw(renderer,last,dancing,last-burst)
  return true
 }
 return {draw,enter}
}
