import * as T from 'three'
import {puppyLooks} from '../../world/talk/boksul-play.ts'
import {yardCenter} from '../../world/homes/boksul-yard.ts'
import {walker} from '../people/walker.ts'
import {contactShade} from '../sky/daylight.ts'
import {boksulYard} from './boksul-yard.ts'
import {freePlay} from '../../world/homes/nursery-freeplay.ts'
import {nurseryToys} from './nursery-toys.ts'
import {group,shape} from '../pets/toys.ts'

export function nursery(home:T.Scene,seed=Math.floor(Math.random()*0x100000000)){
 const play=freePlay(seed)
 const yard=boksulYard(home)
 const {sled}=nurseryToys(yard)
 const tow=shape(yard,new T.CylinderGeometry(.02,.02,1,6),0xad4e2b,0,0,0)
 tow.name='nursery-towline'
 tow.visible=false
 const up=new T.Vector3(0,1,0),rear=new T.Vector3(),grip=new T.Vector3()
 const ball=group(yard),panel=new T.SphereGeometry(.253,6,14,0,Math.PI/3)
 ball.name='class-ball'
 for(let i=0;i<6;i++)shape(ball,panel,[0xe54c58,0xffbd31,0x4abc94][i%3]!,0,0,0).rotation.y=i*Math.PI/3
 const heart=new T.Shape()
 heart.moveTo(0,-.14)
 heart.bezierCurveTo(-.38,.11,-.09,.25,0,.104)
 heart.bezierCurveTo(.09,.25,.38,.11,0,-.14)
 const geometry=new T.ExtrudeGeometry(heart,{depth:.025,bevelSize:.013,bevelThickness:.02,bevelSegments:2,curveSegments:8})
 const pink=new T.MeshStandardMaterial({color:0xff5b62,emissive:0xa31821,side:T.DoubleSide})
 const pupils=[...puppyLooks,'base' as const].map((look,i)=>{
  const pup=walker(home,'pajamas',i===1,true)
  yard.add(pup.root)
  pup.dress(look)
  pup.root.name='classmate-'+i
  pup.root.scale.setScalar(i===5?1.22:i<3?.68:.79)
  const feet=new T.Group(),love=new T.Mesh(geometry,pink)
  yard.add(feet,love)
  const shade=contactShade(feet,1.02)
  return {pup,feet,love,shade}
 })
 let call=-100,last=-1
 return {
  call(t:number){call=t},
  greeting:(t:number)=>t-call<9,
  tick(t:number,player:T.Vector3){
   const active=Math.hypot(player.x-yardCenter.x,player.z-yardCenter.z)<42
   const dt=Math.min(.1,t-last),reset=last<0||t-last>.3
   if(!active){last=-1;return}
   last=t
   const {sled:ride,ball:pass,pups,towing}=play(t,t-call)
   sled.position.set(ride.x,ride.y,ride.z)
   sled.rotation.set(ride.pitch,ride.yaw,0,'YXZ')
   ball.position.set(pass.x,pass.y,pass.z)
   ball.rotation.set(t*2.44,.4,t*1.06)
   pupils.forEach(({pup,feet,love,shade},i)=>{
    const {x,y,z,gather,yaw,pitch,paws}=pups[i]!
    const d=Math.hypot(x-pup.root.position.x,z-pup.root.position.z)
    pup.root.rotation.set(pitch,yaw,0,'YXZ')
    pup.root.position.set(x,y,z)
    pup.move(t+i*.43,reset?0:d,Math.max(dt,0),paws)
    feet.position.set(x,0,z)
    shade(y)
    love.visible=gather>.82
    if(love.visible){
     love.position.set(x,(i===5?2.37:1.62)+y+.08*Math.sin(4*t+i),z)
     love.scale.setScalar(Math.min(1,(gather-.82)*6))
     love.rotation.set(-.27,.31,.17*Math.sin(t*3+i))
    }
   })
   tow.visible=towing
   if(towing){
    const child=pupils[0]!.pup.root
    rear.set(.205,.14,-.386).applyQuaternion(sled.quaternion).add(sled.position)
    grip.set(-.26,.286,-.092).multiplyScalar(child.scale.x).applyQuaternion(child.quaternion).add(child.position)
    tow.position.lerpVectors(rear,grip,.5)
    tow.scale.y=grip.distanceTo(rear)
    tow.quaternion.setFromUnitVectors(up,grip.sub(rear).normalize())
   }
  }
 }
}
