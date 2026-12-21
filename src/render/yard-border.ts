import type {Scene} from 'three'
import {rise,span} from '../world/harbor.ts'
import {yardCell} from '../world/yard.ts'
import {batch,group,oval} from './toys.ts'

// Low, walkable flower beds outside the placement squares.
export function yardBorder(home:Scene){
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 for(const owner of [0,1])for(const side of [-1,1]){
  const {x,z}=yardCell(owner,4,1.5)
  const petal=owner?0xffc693:0xffabac
  function tuft(u:number,v:number,i:number){
   const bed=group(root,x+u*side,0,z+v)
   oval(bed,0x78ad50,0,0,0,.55,.048,.39)
   for(let k=-1;k<=1;k++){
    oval(bed,k?0x43945d:0x66ba57,k*.2,.13,.025*k,.165,.25+.05*Math.sin(i),.143).rotation.z=-k*.83
   }
   const bud=group(bed,.042*Math.cos(i),.369+.084*Math.sin(i),.118)
   bud.rotation.x=-.48
   for(let j=0;j<5;j++){
    const a=j*Math.PI*.4+i
    oval(bud,i%3===1?petal:0xfff7dc,.143*Math.sin(a),.143*Math.cos(a),0,.092,.134,.071).rotation.z=-a
   }
   oval(bud,0xffbe37,0,0,.036,.115,.115,.081)
  }
  for(let i=0;i<7;i++)tuft(3.25+i*.77,-4.38-.13*Math.sin(i*2),i)
  for(const sign of [-1,1]){
   for(let i=0;i<3;i++)tuft(8.83+.09*Math.cos(i),sign*(3.73-.64*i),i+1)
   for(let i=0;i<5;i++){
    const u=8.63-i*.41
    oval(root,i%2?0xe7cb99:0xf8e3bf,x+side*u,.04,z+sign*(4.09+.08*Math.cos(i)),.18,.114,.124).rotation.y=i*.27
   }
  }
  for(const u of [5.28,5.88,6.58])tuft(u,4.16+.12*Math.cos(u),Math.floor(u*3))
 }
 batch(root)
}
