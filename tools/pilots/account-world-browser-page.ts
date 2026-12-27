// Local browser proof only. Real game character meshes and motion rig, synthetic transport.
import * as T from 'three'
import {accountWorldScene,accountWorldStep,accountWorldSpawn} from '../../src/app/scenes/account-world-scene.ts'
import {drawnReady} from '../../src/render/avatar/arrive.ts'
import {previewPresence,type Lease,type PublicBody} from '../../src/app/network/world-presence-client.ts'

type Pilot=ReturnType<typeof previewPresence>
const scene=new T.Scene();scene.background=new T.Color(0xb4dce6)
const halfWidth=10,halfHeight=halfWidth*(innerHeight-50)/innerWidth
const camera=new T.OrthographicCamera(-halfWidth,halfWidth,halfHeight,-halfHeight,.1,100)
camera.position.set(0,11,20);camera.lookAt(0,1,0)
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(1)
renderer.setSize(innerWidth,innerHeight-50);document.body.append(renderer.domElement)
scene.add(new T.HemisphereLight(0xfff7e6,0x8aa5be,2.4))
const light=new T.DirectionalLight(0xffe7bc,2.7);light.position.set(6,12,10);scene.add(light)
const status=document.querySelector('output')!
let world:ReturnType<typeof accountWorldScene>
const looks=[undefined,undefined,'taeyoung','beomjin','seoyeon'] as const
let client:Pilot,lease:Lease,local:PublicBody,keepalive:number,heartbeat:number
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
 keepalive=window.setInterval(()=>void client.renew(),8000)
 world=accountWorldScene(scene,lease)
 local={...accountWorldSpawn(lease.role),...(looks[lease.role]?{avatar:looks[lease.role]}:{})}
 client.update(local)
 heartbeat=window.setInterval(()=>void client.flush(),600)
 return lease
}
async function tick(token:string){
 await client.flush()
 const snap=await request(token,'snapshot')
 if(!snap||!client.ingest(snap))throw Error('Snapshot denied')
 await client.receive(world.enqueue)
 const t=performance.now()/1000
 world.draw(local,client.others(),t)
 // Draw a second frame after the interpolation interval, not by teleporting actors.
 world.draw(local,client.others(),t+1.25)
 const actors=world.actors
 renderer.render(scene,camera)
 status.textContent='Local rendered test · '+lease.worldId+' · seat '+lease.role+' · '+[...actors].filter(([,a])=>a.actor.root.visible).length+' players'
 return [...actors].filter(([,a])=>a.actor.root.visible).map(([role,a])=>({role,x:a.actor.root.position.x,action:a.actor.root.userData.action??'',vertices:a.actor.root.children.length,shovel:!!a.actor.root.getObjectByName('working-shovel')?.visible&&a.actor.root.getObjectByName('working-shovel')?.parent?.parent?.visible===true})).sort((a,b)=>a.role-b.role)
}
Object.assign(window,{pilot:{start,tick,move(x:number){for(let i=0;i<20&&Math.abs(local.x-x)>.05;i++)local=accountWorldStep(local,Math.sign(x-local.x),0,.05);return client.update(local)},action(action:string){local={...local,action,age:0};return client.update(local)},stop:()=>{clearInterval(keepalive);clearInterval(heartbeat);return client.stop()}}})
