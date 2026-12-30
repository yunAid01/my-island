import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {playMenu} from '../../../src/render/hud/play-menu.ts'
import {applyAvatar} from '../../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../../src/render/avatar/arrive.ts'
import {emotions} from '../../../src/world/reactions/reaction.ts'
const scene=new T.Scene();scene.background=new T.Color(0xe2efdc);scene.add(new T.HemisphereLight(0xf9ffff,0xb5a690,2.2))
const light=new T.DirectionalLight(0xffe2c8,2);light.position.set(-4,7,5);scene.add(light)
const actors=[friend(scene,false),friend(scene,true)]
actors[0]!.root.position.x=-1;actors[1]!.root.position.x=1
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(Math.min(innerWidth-24,700),Math.min(innerHeight*.55,420))
document.querySelector('main')!.append(renderer.domElement)
const camera=new T.OrthographicCamera(-2.7,2.7,2.7*renderer.domElement.height/renderer.domElement.width,-2.7*renderer.domElement.height/renderer.domElement.width,.1,30)
camera.position.set(0,2.3,8);camera.lookAt(0,1.1,0)
let active=0
const notice=(s:string)=>{document.querySelector('output')!.textContent=s}
const menu=playMenu(actors,()=>active,()=>performance.now()/1000,()=>true,()=>{},notice)
document.querySelector<HTMLButtonElement>('#switch')!.onclick=()=>{active=1-active;document.body.dataset.active=String(active)}
await drawnReady
document.querySelector<HTMLButtonElement>('#drawn')!.onclick=()=>applyAvatar(actors[active]!.root,'jinju')
addEventListener('keydown',e=>{if(menu.key(e))e.preventDefault()})
function frame(){
 actors.forEach((a,i)=>{
  a.animate(1,0,false)
  const mat=(a.root.getObjectByName('face') as T.Mesh).material as T.Material
  const mood=mat.userData.reaction
  document.body.dataset['actor'+i]=emotions.find(e=>e===mood)??'idle'
 })
 document.body.dataset.modal=String(menu.open())
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
document.body.dataset.active=String(active);frame()
document.body.dataset.ready='1'
