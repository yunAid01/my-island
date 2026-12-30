import * as T from 'three'
import {group,shape} from './toys.ts'
import type {DragonPose} from '../../world/pets/dragon-care.ts'

const love=new T.Shape()
love.moveTo(0,.062)
love.bezierCurveTo(-.081,.176,-.231,.061,0,-.114)
love.bezierCurveTo(.231,.061,.081,.176,0,.062)
const heartForm=new T.ExtrudeGeometry(love,{depth:.024,bevelSize:.016,bevelThickness:.027,bevelSegments:3})
const star=new T.Shape(Array.from({length:10},(_,i)=>{
 const a=i*Math.PI/5,r=i%2?.075:.143
 return new T.Vector2(r*Math.sin(a),r*Math.cos(a))
}))
star.closePath()
const biscuit=new T.ExtrudeGeometry(star,{depth:.042,bevelSize:.009,bevelThickness:.009,bevelSegments:2})

export function dragonTreats(flight:T.Group,face:T.Group){
 let heart:T.Mesh|undefined,snack:T.Group|undefined
 return (pose:DragonPose)=>{
  if(pose?.heart){
   if(!heart){
    heart=shape(flight,heartForm,0xff4566,0,0,0)
    heart.name='dragon-heart'
    heart.castShadow=false
   }
   heart.visible=true
   heart.position.set(.59+.057*Math.sin(5*pose.age),1.12+.28*pose.age,.29)
   heart.rotation.set(-.25,.28*Math.sin(4*pose.age),-.19+.1*Math.sin(6*pose.age))
   heart.scale.setScalar(pose.heart*(1+.1*Math.cos(11*pose.age)))
  }else if(heart)heart.visible=false
  if(pose?.star){
   if(!snack){
    snack=group(face)
    snack.name='dragon-snack'
    shape(snack,biscuit,0xd78336,0,0,0)
    shape(snack,biscuit,0xffdf61,0,0,.049,.81,.81,.27)
   }
   // Keep the end of the arc at the smile even while the head banks in flight.
   const u=1-pose.approach
   snack.visible=true
   snack.position.set(-.31*u,-.144-.21*u+.1*Math.sin(Math.PI*u),.43+.29*u)
   snack.rotation.set(-.28*u,-.32*u,-.67*u)
   snack.scale.setScalar(pose.star)
  }else if(snack)snack.visible=false
 }
}
