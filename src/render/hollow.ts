import type {IslandId} from '../world/islands.ts'
import {attackLight} from './attack-light.ts'
import type {Level} from '../world/attack-marks.ts'
import {retreats} from '../world/retreat.ts'
import {duelGround} from './duel-ground.ts'
import {fieldDuel} from '../world/field-duel.ts'
import {dressPlayer} from './player-clothes.ts'
import {seatRole} from './island-storage.ts'
import {guestStyle} from './guest-style.ts'
import {applyAvatar} from './player-avatar.ts'
import * as T from 'three'
import {paced} from '../world/combat/beat.ts'
import {hollowRules,evade,contact,recovery,type Blade} from '../world/hollow.ts'
import type {Region} from '../world/terrain.ts'
import {ground} from '../world/journey.ts'
import {friend} from './friends.ts'
import {outfit} from './outfit.ts'
import {monster,braceMonster} from './monster.ts'
import {contactShade} from './daylight.ts'
import {carve} from './carvings.ts'
import {batch,box,group} from './toys.ts'
import {hollowStage} from './hollow-stage.ts'

const {sin,cos,PI}=Math
const {smoothstep:smooth,lerp}=T.MathUtils
function pulse(t:number,peak:number,end:number){
 return smooth(t,0,peak)*(1-smooth(t,peak,end))
}

function warning(scene:T.Object3D,floor:(x:number,z:number)=>number){
 const tell=group(scene)
 tell.name='hollow-warning'
 box(tell,0xff5142,0,.19,0,.125,.322,.089).rotation.z=-.084
 carve('spark',tell,0xffdf6a,0,-.097,0,.086,.093,.052)
 batch(tell)
 const halo=new T.RingGeometry(.91,1,48)
 halo.rotateX(-PI/2)
 const fire=new T.MeshBasicMaterial({color:0xff5247,side:T.DoubleSide,transparent:true,depthWrite:false})
 const focus=new T.Mesh(halo,fire),limit=new T.Mesh(halo,fire)
 limit.name='hollow-limit'
 const cx=-1.37,cz=.16
 const normal=new T.Vector3(floor(cx-1,cz)-floor(cx+1,cz),2,floor(cx,cz-1)-floor(cx,cz+1)).normalize()
 limit.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal)
 focus.quaternion.copy(limit.quaternion)
 limit.position.set(cx,floor(cx,cz)+.067,cz)
 focus.position.copy(limit.position)
 limit.scale.set(1.07,1,.94)
 scene.add(focus,limit)
 return {
  draw(t:number,until:number,x:number,y:number,z:number){
   const show=until<.97&&until>=0
   focus.visible=limit.visible=tell.visible=show
   if(!show)return
   const danger=until<=evade
   tell.position.set(x,y+.18+.072*sin(t*15),z)
   tell.scale.setScalar(danger?1.31:1)
   focus.scale.copy(limit.scale).multiplyScalar(.32+.68*(1-until/.97))
   fire.color.setHex(danger?0xff3127:0xff9027)
   fire.opacity=danger?.88:.63
  },
  dispose(){halo.dispose();fire.dispose()}
 }
}

function opponents(scene:T.Object3D,id:Region){
 return [0,1,2].map(n=>{
  const rig=group(scene),tick=monster(rig,id,n)
  const shadow=group(scene),shade=contactShade(shadow,n===2?1.96:1.47)
  rig.visible=shadow.visible=false
  rig.name=['hollow-guard','hollow-flier','hollow-chief'][n]!
  return {rig,shadow,shade,tick}
 })
}

type Placement={scene:T.Scene,x:number,y:number,z:number,seed?:number,avatar?:string,wearing?:number,roam?:boolean,level?:Level,relic?:IslandId}
export function hollow(id:Region,role:number,weapon:Blade,placement?:Placement){
 const field=placement?.roam&&id!=='home'?fieldDuel(id,weapon,placement.level,placement.relic):undefined
 const path=field?.pose
 const game=field??hollowRules(id,weapon)
 let walked=0
 const scene=placement?.scene??new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.05,field?100:60)
 // All choreography uses ring-local coordinates. In the field the terrain,
 // fence, weather and lights still belong to the island.
 const ring=group(scene,placement?.x,placement?.y,placement?.z)
 ring.name='hollow-fighters'
 // Stack a full-size portal deck above the original gate without replacing the island.
 if(field)ring.position.y+=14
 const removeDeck=field&&id!=='home'?duelGround(ring,id):undefined
 const clearStage=placement?undefined:hollowStage(scene,id)
 function floor(x:number,z:number){
  if(field||placement?.seed===undefined)return 0
  return (ground(id,placement.seed,placement.x+x,placement.z+z)??placement.y)-placement.y
 }
 const alarm=path&&id!=='home'?attackLight(ring,path,retreats[id].accent):warning(ring,floor)
 const hero=friend(scene,role===1)
 ring.add(hero.root)
 const seat=seatRole(role)
 if(seat===2||seat===3)guestStyle(hero.root,seat)
 applyAvatar(hero.root,placement?.avatar)
 outfit(hero.root,id,role)
 if(field)dressPlayer(hero.root,placement?.wearing)
 const face=hero.root.getObjectByName('face') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 const faces=new Set([face.material])
 const feet=group(ring),shade=contactShade(feet,1.7),foes=opponents(ring,id)
 const size=new T.Vector2()
 let closed=false,last:number|undefined,elapsed=0,again=-9
 const poof=group(ring)
 const stars=Array.from({length:9},(_,k)=>carve('spark',poof,k%2?0xffe270:0xfffbe3,0,0,0,.11,.17,.067))
 camera.position.set(0,5,10.5).add(ring.position)
 camera.lookAt(ring.position.x,ring.position.y+1,ring.position.z)

 function draw(renderer:T.WebGLRenderer,t:number){
  if(closed)return
  // Never skip a whole telegraph or a dodge window on a slow device.
  if(last!==undefined&&t>last&&t-last<3)elapsed+=field?Math.min(.125,t-last):t-last
  last=t
  game.advance(elapsed)
  // A blow asked for a little too early is struck as soon as the arm is free.
  if(elapsed-again<recovery)attack()
  const {time,until,waveAge,assault,evasion,hurt,knock,counter}=game.sample()
  const {result,wave}=game.status()
  const win=result==='win',lose=result==='lose'
  const active=foes[wave-1]!
  for(const foe of foes)foe.rig.visible=foe.shadow.visible=foe===active
  const {rig,shadow,tick}=active
  const air=wave===2,chief=wave===3
  const spawn=wave===1?1:smooth(waveAge,0,.39)
  const fall=Number.isFinite(knock)?smooth(knock,.12,.6):0
  const scale=(chief?1.32:air?.96:1.07)*spawn*(1-fall)
  const swing=pulse(assault,contact,.594)
  // The enemy first draws back, then leaps toward the marked floor tile.
  const prep=lose?0:smooth(.97-until,0,.64)*(1-smooth(.97-until,.73,.966))
  const leap=Math.max(lose?0:smooth(.25-until,0,.25),1-smooth(Math.min(hurt,counter),0,.42))
  const approach=leap*(1-.81*swing)
  const x=path?.foe.x??lerp(1.27+.19*cos(time*2.3)+.33*prep+.82*(1-spawn),-.13,approach)+.51*fall
  const z=path?.foe.z??lerp(-.23+.246*sin(time*1.94),.128,approach)
  const lift=tick(time,time*.986+wave)
  const y=air?lerp(lift,.788,Math.max(swing,approach)):.12*sin(approach*PI)
  rig.scale.setScalar(Math.max(.0001,scale))
  const enemyFloor=floor(x,z)
  rig.position.set(x,enemyFloor+y+.46*sin(fall*PI),z)
  rig.rotation.set(.22*approach-.18*prep,path?Math.atan2(path.hero.x-x,path.hero.z-z):-1.03-.428*approach+.15*sin(time*2.3),-.75*fall)
  shadow.position.set(x,enemyFloor,z)
  shadow.scale.setScalar(scale)
  active.shade(y)
  alarm.draw(time,lose?Infinity:until,x,enemyFloor+y+(chief?3:air?1.41:2.04),z)
  poof.visible=knock>=0&&knock<.78
  if(poof.visible)stars.forEach((star,i)=>{
   const a=i*PI*2/stars.length
   const r=.16+1.07*smooth(knock,0,.613)
   star.position.set(x+sin(a)*r,enemyFloor+y+.82+cos(a)*r+.49*knock,z+.52)
   star.rotation.z=knock*4+a
   star.scale.set(.11,.17,.067).multiplyScalar(pulse(knock,.264,.766))
  })

  const dodge=pulse(evasion,.239,.61),flinch=pulse(hurt,.117,.434)
  const sidestep=1.03*dodge,step=(weapon==='sword'?.677:.117)*swing
  const hx=path?.hero.x??-1.37+step-.42*dodge-.242*flinch,hz=path?.hero.z??.16+sidestep-.21*swing
  const hop=.408*dodge+.16*flinch
  const victory=win?smooth(knock,.34,.86):0
  const heroFloor=floor(hx,hz)
  hero.root.position.set(hx,heroFloor+hop,hz)
  const aim=Math.atan2(x-hx,z-hz)
  hero.root.rotation.set(-.188*flinch-.339*dodge-.47*Number(lose),
   (path?.yaw??lerp(1.092,aim,swing))-1.04*victory,.221*dodge-.128*flinch)
  hero.animate(time,path?.walk??0,win,(path?.distance??0)-walked,weapon,placement?.relic)
  walked=path?.distance??0
  if(assault>=0&&assault<recovery)hero.strike(weapon,paced(assault,recovery))
  if(victory>0)hero.cheer(time,.27*Math.abs(sin(time*5))*victory,victory)
  faces.add(face.material)
  feet.position.set(hx,heroFloor,hz);shade(hop)

  renderer.getSize(size)
  const aspect=Math.max(.16,size.x/Math.max(1,size.y))
  const reveal=field?1-smooth(time,.14,1.15):0
  const height=field?lerp(Math.max(12,9.7/aspect),Math.max(34,29/aspect),reveal):Math.max(5.68,6.65/aspect)
  if(path){
   // Track the player, biasing the frame toward the foe only while it is close.
   const follow=Math.min(.33,2.5/Math.max(.001,Math.hypot(x-hx,z-hz)))
   const cx=ring.position.x+lerp(hx,x,follow),cz=ring.position.z+lerp(lerp(hz,z,follow),-4,reveal)
   camera.position.set(cx,ring.position.y+14+10*reveal,cz+15+16*reveal)
   camera.lookAt(cx,ring.position.y+.74,cz)
  }
  camera.left=-height*aspect/2;camera.right=-camera.left
  camera.top=height*.5;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 function attack(){
  if(closed)return
  if(game.attack()){again=-9;braceMonster(foes[game.status().wave-1]!.rig)}else if(elapsed-again>=recovery)again=elapsed
 }
 function dodge(){if(!closed){again=-9;game.dodge()}}
 function dispose(){
  if(closed)return
  closed=true
  clearStage?.();removeDeck?.();alarm.dispose()
  for(const mat of faces){mat.map?.dispose();mat.dispose()}
  // The rig's shared carving, outfit and tool buffers also serve the main map.
  ring.traverse(o=>{
   if(o instanceof T.InstancedMesh)o.dispose()
   if(o instanceof T.Mesh&&o.material.userData?.animatedSleeve)o.material.dispose()
  })
  // The portrait owns its sculpted buffers but shares its expressions and hair material.
  for(const part of ['neighbor-face','neighbor-hair']){
   const mesh=hero.root.getObjectByName(part)
   if(mesh instanceof T.Mesh)mesh.geometry.dispose()
  }
  ring.removeFromParent()
  ring.clear()
  if(!placement)scene.clear()
 }
 return {draw,attack,dodge,status:game.status,dispose,move:(x:number,z:number)=>field?.move(x,z),locations:()=>path}
}
