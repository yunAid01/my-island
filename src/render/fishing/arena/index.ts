import * as T from 'three'
import {fish} from '../../../world/fishing/catalog/fishing.ts'
import type {Gear} from '../../../world/fishing/gear/fishing-gear.ts'
import type {FishingPose} from '../../../world/pair.ts'
import type {Region} from '../../../world/terrain.ts'
import {shoal} from '../../harbor-town/aquarium-fish.ts'
import {angling,fightReach,type Fight} from '../angling/angling.ts'
import {laneFor} from '../angling/fishing-view.ts'
import {farSetting,nearSetting} from './setting.ts'
import {themes} from './themes.ts'
import {arenaBed,arenaSky,arenaWater} from './water.ts'

export type Angler={root:T.Group,animate:(t:number,walk:number,wave:boolean)=>void,cast:(packet?:FishingPose)=>void}
const deck=.49,reach=7.2
// The tug-of-war has a stage of its own: open water, one small landing and
// nothing that could stand between the camera, the line and the fish. The
// angler visits it only while a frame is drawn, so the island never notices.
function stage(region:Region){
 const theme=themes[region],scene=new T.Scene(),clock={value:0}
 const water=arenaWater(theme,clock),sky=arenaSky(theme);scene.add(sky.mesh,water.mesh,arenaBed(theme,clock))
 scene.fog=new T.Fog(theme.haze,45,120)
 const sun=new T.DirectionalLight(0xfff3da,2.5),fill=new T.HemisphereLight(0xffffff,theme.shallow,1.7)
 sun.position.set(6,13,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.03
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});scene.add(sun,fill)
 const locals=fish.filter(f=>f.region===region&&f.size<70),pick=[locals[0],locals[Math.floor(locals.length/2)]].flatMap(f=>f?[f]:[])
 const shoals:ReturnType<typeof shoal>[]=[],school=(spec:typeof fish[number],i:number)=>()=>void shoals.push(shoal(scene,spec,.62,t=>{const a=t*(.17+.05*i)+i*3;return {x:(6.4+2*i)*Math.sin(a),y:-1.1-.3*i,z:-13-4*i+(2.6+i)*Math.cos(a)}},i*4))
 let rod:ReturnType<typeof angling>|undefined
 // One piece a frame, so walking up to the water never stutters.
 const steps=[()=>void scene.add(nearSetting(theme)),()=>void scene.add(farSetting(theme)),...pick.map(school),()=>{rod=angling(scene)}]
 return {scene,steps,rod:(...args:Parameters<ReturnType<typeof angling>>)=>rod!(...args),light(night:number){
  sun.intensity=2.5-1.7*night;fill.intensity=1.7-.75*night;sun.color.setHex(0xfff3da).lerp(new T.Color(0x9db9ff),night)
  water.dim.value.setRGB(1-.72*night,1-.6*night,1-.36*night);sky.dim.value.copy(water.dim.value);scene.fog!.color.setHex(theme.haze).multiply(water.dim.value)
 },tick(t:number){clock.value=t;shoals.forEach(s=>s(t))}}
}
export type FishingArena=ReturnType<typeof fishingArena>
export function fishingArena(){
 const stages=new Map<Region,ReturnType<typeof stage>>(),lens=new T.PerspectiveCamera(42,1,.1,140),steady=lens.clone()
 const eye=new T.Vector3(),look=new T.Vector3(),at=new T.Vector3(),turn=new T.Euler()
 const ready=new Set<Region>()
 return {ready:(region:Region)=>ready.has(region),prepare(renderer:T.WebGLRenderer,actor:Angler,region:Region){
  if(ready.has(region))return
  let place=stages.get(region)
  if(!place){place=stage(region);stages.set(region,place);return}
  const step=place.steps.shift()
  if(step){step();if(!place.steps.length){
   // Compile with the angler on stage, then give the island its actor back.
   const {root}=actor,home=root.parent
   place.scene.add(root)
   void renderer.compileAsync(place.scene,lens).then(()=>ready.add(region),()=>ready.add(region))
   if(home)home.add(root);else root.removeFromParent()
  }}
 },draw(renderer:T.WebGLRenderer,actor:Angler,region:Region,t:number,seconds:number,gear:Gear,fight:Fight,night:number){
  const place=stages.get(region)!,canvas=renderer.domElement,aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),tall=aspect<1
  // Low enough to see the far shore, high enough that the fish's lane runs
  // clear above the angler's head from one side to the other.
  eye.set(tall?.35:1,tall?6.4:5.4,tall?6.6:5.8);look.set(eye.x,tall?-.2:.3,-7.4)
  const wide=tall?56:48;steady.fov=wide;steady.aspect=aspect;steady.position.copy(eye);steady.lookAt(look);steady.updateProjectionMatrix();steady.updateMatrixWorld()
  laneFor({x:0,y:deck,z:0,yaw:Math.PI,water:0,distance:reach+fightReach},steady,8)
  // The camera swoops in at the start and kicks a little with every good pull.
  const arrive=1-T.MathUtils.smootherstep(seconds,0,.7),kick=fight.strike>=0?Math.exp(-7*fight.strike):0,rush=fight.burst?1:0
  lens.aspect=aspect;lens.fov=wide+13*arrive-3.2*kick+1.8*rush*Math.sin(t*3);lens.updateProjectionMatrix()
  lens.position.copy(eye);lens.position.x+=.05*kick*Math.sin(t*70)+.02*rush*Math.sin(t*43);lens.position.y+=1.6*arrive+.05*kick*Math.cos(t*61);lens.lookAt(look)
  const {root}=actor,home=root.parent,seen=root.visible
  at.copy(root.position);turn.copy(root.rotation)
  place.light(night);place.tick(t)
  place.scene.add(root);root.visible=true;root.position.set(0,deck,0);root.rotation.set(0,Math.PI,0)
  actor.animate(t,0,false);actor.cast({phase:'bite',seconds,level:0,distance:reach,net:false})
  place.rod(root,'bite',seconds,0,0,reach,'',false,undefined,gear,{...fight,size:tall?.92:1.4})
  renderer.render(place.scene,lens)
  actor.cast();root.position.copy(at);root.rotation.copy(turn);root.visible=seen
  if(home)home.add(root);else root.removeFromParent()
 }}
}
