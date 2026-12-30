import {atelierMesh} from '../atelier/atelier.ts'
import type {Scene} from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {hasYard,yardCell,yardLevel} from '../../world/homes/yard.ts'
import {batch,group,oval} from '../pets/toys.ts'

// Low, walkable flower beds outside the placement squares.
export function yardBorder(home:Scene){
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 for(const owner of [0,1].filter(hasYard))for(const side of [-1,1]){
  const {x,z}=yardCell(owner,4,1.5),y=yardLevel(owner)
  function tuft(u:number,v:number,i:number){
   const bloom=atelierMesh('posy')
   bloom.position.set(x+u*side,y,z+v)
   bloom.rotation.y=.61*i*side
   bloom.scale.setScalar(.8+.14*Math.sin(i*8+owner))
   root.add(bloom)
  }
  for(let i=0;i<7;i++)tuft(3.25+i*.77,-4.38-.13*Math.sin(i*2),i)
  for(const sign of [-1,1]){
   for(let i=0;i<3;i++)tuft(8.83+.09*Math.cos(i),sign*(3.73-.64*i),i+1)
   for(let i=0;i<5;i++){
    const u=8.63-i*.41
    oval(root,i%2?0xe7cb99:0xf8e3bf,x+side*u,y+.04,z+sign*(4.09+.08*Math.cos(i)),.18,.114,.124).rotation.y=i*.27
   }
  }
  for(const u of [5.28,5.88,6.58])tuft(u,4.16+.12*Math.cos(u),Math.floor(u*3))
 }
 batch(root)
}
