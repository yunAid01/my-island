// Local browser proof only. Real game character meshes and motion rig, synthetic transport.
import * as T from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {applyAvatar} from '../../src/render/people/player-avatar.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {previewPresence,type Lease,type PublicBody,type PublicPeer} from '../../src/app/network/world-presence-client.ts'

type Pilot=ReturnType<typeof previewPresence>
const scene=new T.Scene();scene.background=new T.Color(0xb4dce6)
const halfWidth=10,halfHeight=halfWidth*(innerHeight-50)/innerWidth
const camera=new T.OrthographicCamera(-halfWidth,halfWidth,halfHeight,-halfHeight,.1,100)
camera.position.set(0,9,19);camera.lookAt(0,0.8,0)
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(1)
renderer.setSize(innerWidth,innerHeight-50);document.body.append(renderer.domElement)
scene.add(new T.HemisphereLight(0xfff7e6,0x8aa5be,2.4))
const light=new T.DirectionalLight(0xffe7bc,2.7);light.position.set(6,12,10);scene.add(light)
const ground=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x8abf79}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.03;scene.add(ground)
const status=document.querySelector('output')!
const actors=new Map<number,ReturnType<typeof friend>>(),actions=new Map<number,PublicPeer>()
const looks=[undefined,undefined,'taeyoung','beomjin','seoyeon'] as const
let client:Pilot,lease:Lease,local:PublicBody
async function request(token:string,op:string,value?:unknown){
 const reply=await fetch('/pilot',{method:'POST',headers:{Authorization:token,'Content-Type':'application/json'},body:JSON.stringify({op,value})})
 if(!reply.ok)throw Error('Local transport denied')
 return reply.json()
}
async function start(token:string){
 await drawnReady
 lease=await request(token,'claim')
 if(!lease)throw Error('Seat denied')
 client=previewPresence(lease,{
  publish:(packet,essential)=>request(token,'publish',{packet,essential}),
  renew:()=>request(token,'renew'),release:()=>request(token,'release'),
  events:()=>request(token,'events'),acknowledge:event=>request(token,'ack',event)
 })
 local={zone:'home',seed:0,x:(lease.role-2)*3,y:0,z:0,yaw:0,wave:false,action:'',age:0,...(looks[lease.role]?{avatar:looks[lease.role]}:{})}
 client.update(local)
 return lease
}
function show(role:number,p:PublicBody,t:number){
 let actor=actors.get(role)
 if(!actor){actor=friend(scene,role===1);actor.root.name='seat-'+role;actors.set(role,actor)}
 applyAvatar(actor.root,p.avatar)
 actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.y=p.yaw;actor.root.visible=true
 actor.animate(t,0,p.wave,0,p.tool??'')
 actor.work(p.action,p.age)
}
async function tick(token:string){
 await client.flush()
 const snap=await request(token,'snapshot')
 if(!snap||!client.ingest(snap))throw Error('Snapshot denied')
 await client.receive(event=>{actions.set(event.role,event);return true})
 for(const a of actors.values())a.root.visible=false
 const t=performance.now()/1000
 show(lease.role,local,t)
 for(const peer of client.others()){
  const last=actions.get(peer.role)
  show(peer.role,last?.generation===peer.generation&&last.serial>=peer.serial?last.body:peer.body,t)
 }
 renderer.render(scene,camera)
 status.textContent='Local rendered test · '+lease.worldId+' · seat '+lease.role+' · '+[...actors].filter(([,a])=>a.root.visible).length+' players'
 return [...actors].filter(([,a])=>a.root.visible).map(([role,a])=>({role,x:a.root.position.x,action:actions.get(role)?.body.action??'',vertices:a.root.children.length,shovel:!!a.root.getObjectByName('working-shovel')?.visible&&a.root.getObjectByName('working-shovel')?.parent?.parent?.visible===true})).sort((a,b)=>a.role-b.role)
}
Object.assign(window,{pilot:{start,tick,move(x:number){local={...local,x};return client.update(local)},action(action:string){local={...local,action,age:.3};return client.update(local)},stop:()=>client.stop()}})
