import * as T from 'three'
import {puppyAt,puppyLooks} from '../world/boksul-play.ts'
import {yardCenter} from '../world/boksul-yard.ts'
import {walker} from './walker.ts'
import {contactShade} from './daylight.ts'
import {boksulYard} from './boksul-yard.ts'
import {wrapHeading} from '../world/stride.ts'

export function nursery(home:T.Scene){
 const yard=boksulYard(home)
 const heart=new T.Shape()
 heart.moveTo(0,-.14)
 heart.bezierCurveTo(-.38,.11,-.09,.25,0,.104)
 heart.bezierCurveTo(.09,.25,.38,.11,0,-.14)
 const geometry=new T.ExtrudeGeometry(heart,{depth:.025,bevelSize:.013,bevelThickness:.02,bevelSegments:2,curveSegments:8})
 const pink=new T.MeshStandardMaterial({color:0xff5b62,emissive:0xa31821,side:T.DoubleSide})
 const pupils=puppyLooks.map((look,i)=>{
  const pup=walker(home,'pajamas',i===1,true)
  yard.add(pup.root)
  pup.dress(look)
  pup.root.scale.setScalar(i===1?.86:.79)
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
   pupils.forEach(({pup,feet,love,shade},i)=>{
    const {x,y,z,gather}=puppyAt(i,t,t-call)
    const dx=x-pup.root.position.x,dz=z-pup.root.position.z
    const yaw=gather>.9?Math.atan2(-x*.4,2):Math.atan2(dx,dz)
    const d=Math.hypot(dx,dz)
    if(d>.001||gather>.9)pup.root.rotation.y+=wrapHeading(yaw-pup.root.rotation.y)*(reset?1:1-Math.exp(-10*dt))
    pup.root.position.set(x,y,z)
    pup.move(t+i*.43,reset?0:d,dt)
    feet.position.set(x,0,z)
    shade(y)
    love.visible=gather>.82
    if(love.visible){
     love.position.set(x,1.62+y+.08*Math.sin(4*t+i),z)
     love.scale.setScalar(Math.min(1,(gather-.82)*6))
     love.rotation.set(-.27,.31,.17*Math.sin(t*3+i))
    }
   })
  }
 }
}
