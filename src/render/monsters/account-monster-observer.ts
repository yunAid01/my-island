import * as T from 'three'
import {monster,braceMonster} from './monster.ts'
import {wildHealth} from '../wildlife/wild-health.ts'
import {landscape} from '../land/land.ts'
import {span,rise} from '../../world/travel/journey.ts'
import {fieldMonster} from '../../world/monsters/field-monsters.ts'
import type {AccountEntryTicket} from '../../app/session/account-preview-session.ts'

type Snapshot={worldId:string,role:number,generation:number,revision:number,region:'lava',seed:0,slot:number,
 monsterGeneration:number,hp:number,maxHp:number,deadUntil:number,at:number,x:number,y:number,z:number}
const safe=(n:number)=>Number.isSafeInteger(n)&&n>=0
// One representative server-selected lava monster; never infer HP, damage,
// reward or respawn from animation/click/time. Server snapshots decide.
export function accountMonsterObserver(canvas:HTMLCanvasElement,ticket:AccountEntryTicket){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));scene.background=new T.Color(0x78656c)
 const camera=new T.PerspectiveCamera(45,1,.1,100),sun=new T.DirectionalLight(0xffe1b2,2)
 sun.position.set(-40,70,35);scene.add(sun,new T.HemisphereLight(0xf7e2df,0x796080,1.5))
 const land=new T.Group();scene.add(land);landscape(land,'lava',0);land.scale.set(span,rise,span)
 let current:Snapshot|undefined,root:T.Group|undefined,health:ReturnType<typeof wildHealth>|undefined
 let animate:ReturnType<typeof monster>|undefined,lastValid=0,frame=0,closed=false,hits=0,lastDraw=0
 function hide(){if(root)root.visible=false}
 function sample(s:Snapshot){
  if(!s||s.worldId!==ticket.worldId||s.role!==ticket.role||s.generation!==ticket.generation||s.region!=='lava'||s.seed!==0||
   ![s.revision,s.slot,s.monsterGeneration,s.hp,s.maxHp,s.deadUntil,s.at].every(safe)||![s.x,s.y,s.z].every(Number.isFinite)||
   s.maxHp!==fieldMonster('lava',s.slot).hp||s.hp>s.maxHp||(s.hp===0)!==(s.deadUntil>0)||
   current&&(s.slot!==current.slot||s.revision<current.revision||s.monsterGeneration<current.monsterGeneration||
   s.monsterGeneration===current.monsterGeneration&&(s.hp>current.hp||s.revision===current.revision&&s.hp!==current.hp)||s.at<current.at)){
   hide();return false
  }
  if(!root){
   const rank=fieldMonster('lava',s.slot);root=new T.Group();root.name='account-observed-monster';root.scale.setScalar(rank.size)
   scene.add(root);animate=monster(root,'lava',rank.variant,rank.tempo);health=wildHealth(root,rank.variant===1,rank.hp,rank.reach)
  }
  if(current&&s.monsterGeneration===current.monsterGeneration&&s.hp<current.hp){braceMonster(root);hits++}
  current={...s};lastValid=performance.now();root.position.set(s.x,s.y,s.z);root.rotation.y=.35;root.visible=s.hp>0
  health!.sync(s.hp)
  return true
 }
 function draw(t:number){
  if(closed)return;frame=requestAnimationFrame(draw)
  if(!root||!current||t-lastDraw<40||document.hidden)return;lastDraw=t
  const w=canvas.clientWidth||390,h=canvas.clientHeight||250
  if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  if(t-lastValid>2200)hide()
  const {x,y,z}=root.position
  camera.position.set(x+7,y+6,z+12);camera.lookAt(x,y+1.3,z)
  if(root.visible){const seconds=t/1000;animate!(seconds,seconds*.55);health!.sample(seconds,1,true)}
  renderer.render(scene,camera)
 }
 frame=requestAnimationFrame(draw)
 return {sample,hide,state:()=>({hp:current?.hp,generation:current?.monsterGeneration,visible:!!root?.visible,
  healthVisible:!!root?.getObjectByName('wild-health')?.visible,hits,draws:renderer.info.render.calls}),
  close(){closed=true;cancelAnimationFrame(frame);renderer.dispose()}}
}
