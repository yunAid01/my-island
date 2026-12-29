import * as T from 'three'
import {dungeon,type NodeId,type Response} from '../../world/gear-dungeon/routes.ts'
import {createRun,type DungeonRun} from '../../world/gear-dungeon/run.ts'
import {nativeRouteResponse,nativeRouteMove,routePrompt,routeReady} from '../../world/gear-dungeon/native-route.ts'
import {dungeonModel} from './dungeon-model.ts'
import {friend} from '../friends.ts'
import {applyAvatar} from '../player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import type {Level} from '../../world/attack-marks.ts'
import type {IslandId} from '../../world/islands.ts'
const labels:Record<Response,string>={wait:'잠시 기다리기',step:'표식 밟기',light:'등불 비추기',listen:'소리 듣기'}
const css=`#retreat.route-walk[open]{justify-content:flex-end;align-items:flex-end;background:linear-gradient(90deg,transparent 48%,#19343649)}#retreat.route-walk>:not(.route-card){display:none}#retreat .route-card{width:min(360px,45vw);max-height:88vh;overflow:auto;background:#20313aee;border:2px solid #ffedc3;border-radius:22px;padding:15px;color:#fff8df;box-shadow:0 8px 22px #17202977}#retreat .route-card[hidden]{display:none}#retreat .route-card h2{font-size:20px;margin:5px 0}#retreat .route-card p{font-size:13px;line-height:1.45;margin:5px 0}#retreat .route-card nav{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}#retreat .route-card button{padding:8px;font-size:13px;white-space:normal}#retreat .route-card button[data-route-fight]{background:#ffcf78;width:100%;margin-top:8px}#retreat .route-card [role=status]{color:#ffdb9b;min-height:19px}#retreat .route-card button:disabled{opacity:.55} @media(orientation:portrait){#retreat.route-walk[open]{align-items:center;background:linear-gradient(transparent 45%,#19343655)}#retreat .route-card{width:min(95vw,410px);max-height:47dvh;padding:10px}}`
function add<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,text=''){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
export function nativeRoutePanel(panel:HTMLDialogElement,back:()=>void,look:()=>{role:number,wearing?:number,avatar?:string}){
 add(document.head,'style',css)
 const card=add(panel,'section');card.className='route-card';card.hidden=true
 const camera=new T.OrthographicCamera(-8,8,8,-8,.05,110),screen=new T.Vector2()
 let scene:T.Scene|undefined,model:ReturnType<typeof dungeonModel>|undefined,hero:ReturnType<typeof friend>|undefined,run:DungeonRun|undefined,level:Level='중',ready:()=>void=()=>{}
 let motion:{next:DungeonRun,start:number,from:T.Vector3,to:T.Vector3}|undefined,time=0,walked=0,notice=''
 const actor='local',vector=(id:NodeId)=>{const n=dungeon(run!.island).nodes.find(n=>n.id===id)!;return new T.Vector3(n.x,n.h,n.z)}
 function button(parent:HTMLElement,title:string,key:string,value:string,action:()=>void,disabled=false){const b=add(parent,'button',title);b.type='button';b.dataset[key]=value;b.disabled=disabled;b.onclick=()=>{if(!b.disabled&&card.contains(b))action()};return b}
 function paint(){
  if(!run)return
  card.replaceChildren();const d=dungeon(run.island),node=d.nodes.find(n=>n.id===run!.positions[actor])!
  add(card,'small',level+' · 단서 '+run.solved.length+'/'+(level==='상'?3:2)+' · '+d.feature)
  add(card,'h2',node.label);add(card,'p',d.story)
  const msg=add(card,'p',notice);msg.setAttribute('role','status')
  const prompt=routePrompt(run,actor)
  if(prompt){add(card,'p',prompt.label);const nav=add(card,'nav');for(const [key,name] of Object.entries(labels))button(nav,name,'routeResponse',key,()=>answer(key as Response),!!motion)}
  const nav=add(card,'nav')
  for(const id of node.neighbors){if(id==='exit')continue;const n=d.nodes.find(n=>n.id===id)!;button(nav,n.label,'routeGo',id,()=>go(id),!!motion||!nativeRouteMove(run,actor,id,level))}
  if(routeReady(run,actor,level))button(card,'수호자 전투 시작','routeFight','',()=>{hide();ready()})
  button(card,'포털로 돌아가기','routeExit','',back)
 }
 function answer(response:Response){if(!run||motion)return;const next=nativeRouteResponse(run,actor,response);if(!next){notice='다른 표식을 살펴보고 다시 시도해요.';paint();return}run=next;model?.sync(run);notice='단서를 해결했어요!';paint()}
 function go(id:NodeId){if(!run||motion)return;const next=nativeRouteMove(run,actor,id,level);if(!next){notice='먼저 필요한 단서를 모아 문을 열어야 해요.';paint();return}motion={next,start:time,from:vector(run.positions[actor]!),to:vector(id)};notice='길을 따라 이동 중…';paint()}
 function hide(){
  card.hidden=true;panel.classList.remove('route-walk');motion=undefined;run=undefined
  scene?.traverse(o=>{if(o instanceof T.InstancedMesh){o.dispose();if(o.userData.ownGeometry)o.geometry.dispose()}if(o instanceof T.Mesh&&o.material instanceof T.Material&&o.material.userData?.animatedSleeve)o.material.dispose()})
  const face=hero?.root.getObjectByName('face');if(face instanceof T.Mesh&&face.material instanceof T.MeshStandardMaterial){face.material.map?.dispose();face.material.dispose()}
  for(const part of ['neighbor-face','neighbor-hair']){const m=hero?.root.getObjectByName(part);if(m instanceof T.Mesh)m.geometry.dispose()}
  scene?.clear();scene=undefined;model=undefined;hero=undefined
 }
 function begin(id:IslandId,choice:Level,finish:()=>void){
  hide();run=createRun('local-dungeon',id,[actor]);level=choice;ready=finish;notice='갈림길에서 단서를 찾아 수호자에게 가요.';time=walked=0
  scene=new T.Scene();scene.background=new T.Color(dungeon(id).ground).lerp(new T.Color(0x203447),.48);scene.add(new T.HemisphereLight(0xffecd1,0x6e88a0,2.1));const sun=new T.DirectionalLight(0xffe4b2,2.3);sun.position.set(-5,10,7);scene.add(sun)
  model=dungeonModel(scene,id,true);model.sync(run);const p=look();hero=friend(scene,p.role===1);applyAvatar(hero.root,p.avatar);dressPlayer(hero.root,p.wearing);hero.root.position.copy(vector('entry'));hero.root.rotation.y=Math.PI
  panel.classList.add('route-walk');card.hidden=false;panel.setAttribute('aria-label',dungeon(id).name+' 탐험');if(!panel.open)panel.showModal();paint()
 }
 function key(e:KeyboardEvent){
  if(e.code==='Escape'){e.preventDefault();back();return}
  if(!run||motion||e.repeat)return
  const dir:Record<string,[number,number]>={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}
  const v=dir[e.code];if(!v)return;e.preventDefault()
  const at=run.positions[actor]!,n=dungeon(run.island).nodes.find(n=>n.id===at)!,from=vector(at)
  const choices=n.neighbors.filter(id=>nativeRouteMove(run!,actor,id,level)).map(id=>{const d=vector(id).sub(from);return {id,score:(d.x*v[0]+d.z*v[1])/Math.hypot(d.x,d.z)}}).filter(x=>x.score>.2).sort((a,b)=>b.score-a.score)
  if(choices[0])go(choices[0].id)
 }
 function draw(renderer:T.WebGLRenderer,t:number){
  if(!scene||!hero||!run)return false
  time=t;let speed=0,delta=0
  if(motion){const {from,to,start,next}=motion,span=Math.max(.65,from.distanceTo(to)/3.4),u=T.MathUtils.clamp((t-start)/span,0,1),prior=hero.root.position.clone();hero.root.position.lerpVectors(from,to,u);hero.root.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);delta=prior.distanceTo(hero.root.position);walked+=delta;speed=1;if(u>=1){run=next;motion=undefined;model?.sync(run);notice='';paint()}}
  hero.animate(t,speed,false,delta);model?.tick(t)
  renderer.getSize(screen);const aspect=Math.max(.2,screen.x/Math.max(1,screen.y)),height=Math.max(12,10/aspect),p=hero.root.position
  camera.top=height/2;camera.bottom=-height/2;camera.left=-height*aspect/2;camera.right=height*aspect/2;camera.updateProjectionMatrix();const offset=aspect<1?new T.Vector3(0,0,2.7):new T.Vector3(2.6,0,0)
  camera.position.set(p.x+7+offset.x,p.y+12,p.z+10+offset.z);camera.lookAt(p.x+offset.x,p.y+.55,p.z+offset.z);renderer.render(scene,camera);return true
 }
 return {begin,hide,key,draw,active:()=>!card.hidden}
}
