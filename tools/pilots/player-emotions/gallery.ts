import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {guestStyle} from '../../../src/render/people/guest-style.ts'
import {applyAvatar} from '../../../src/render/people/player-avatar.ts'
import {friendAvatars} from '../../../src/world/wardrobe/avatar.ts'
import {emotions,emotionLabel,emotionDuration,reactionReceiver,type Emotion} from '../../../src/world/reactions/reaction.ts'
import {reactionFace} from '../../../src/render/reactions/reaction-face.ts'
const scene=new T.Scene();scene.background=new T.Color(0xf6efd9)
const camera=new T.OrthographicCamera(-6,6,2.8,-2.8,.1,100);camera.position.set(0,3.45,12);camera.lookAt(0,2.3,0)
const ray=new T.DirectionalLight(0xffe4c1,2.3);ray.position.set(-4,6,5)
scene.add(ray,new T.HemisphereLight(0xf0f9ff,0xaaa18b,1.9))
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1200,560)
document.querySelector('main')!.append(renderer.domElement)
const actors=Array.from({length:12},(_,i)=>{
 const a=friend(scene,i>=6)
 a.root.position.set(-5+2*(i%6),i<6?2.4:0,0)
 a.animate(1,0,false);return a
})
const render=()=>renderer.render(scene,camera)
function draw(a:ReturnType<typeof friend>,kind:Emotion|undefined,park:boolean){
 a.animate(1,0,false)
 return reactionFace(a.root,kind,park)
}
function gallery(){
 actors.forEach((a,i)=>draw(a,emotions[i%6],i>=6));render()
 document.body.dataset.mode='gallery'
}
const peers=Array.from({length:4},()=>reactionReceiver())
let issued=0,timer=0
function select(kind:Emotion){
 clearTimeout(timer)
 const now=Math.max(Date.now(),issued+1);issued=now
 for(const peer of peers)peer.receive({kind,issued},now)
 const repaint=(time:number)=>{
  actors.forEach((a,i)=>draw(a,peers[i%4]!.current(time),i>=6));render()
  document.body.dataset.mode=peers.every(p=>p.current(time)===kind)?kind:'idle'
 }
 repaint(now)
 timer=window.setTimeout(()=>repaint(now+emotionDuration),emotionDuration)
}
for(const kind of emotions){const button=document.createElement('button');button.textContent=emotionLabel[kind];button.onclick=()=>select(kind);document.querySelector('nav')!.append(button)}
const reset=document.createElement('button');reset.textContent='전체 표정 보기';reset.onclick=()=>{clearTimeout(timer);gallery()};document.querySelector('nav')!.append(reset)
gallery()
// Focused checks use the actual selected models, not approximated faces.
const check=friend(new T.Scene(),false)
for(const role of [2,3] as const){guestStyle(check.root,role);check.animate(1,0,false);for(const kind of emotions)if(!reactionFace(check.root,kind))throw Error('Guest reaction failed')}
for(const avatar of friendAvatars){
 applyAvatar(check.root,avatar);check.animate(1,0,false)
 for(const kind of emotions)if(!reactionFace(check.root,kind))throw Error('Selectable reaction failed: '+avatar)
}
document.body.dataset.ready='1'
