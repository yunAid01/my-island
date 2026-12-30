import {Color} from 'three'
import {playerHandForm} from '../../people/player-hand.ts'

type Batch={positions:number[],colors:number[],indices:number[],uv:number[],clothUV?:number[]}
// Bake the same continuous palm as the player into the resident's existing
// sleeve batch. Colour, material, hand socket and draw count stay unchanged.
export function appendResidentHand(batch:Batch,skin:number,side:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const g=playerHandForm(side),p=g.attributes.position!,offset=batch.positions.length/3
 const color=new Color(skin)
 for(let i=0;i<p.count;i++){
  const px=x+w*p.getX(i),py=y+h*p.getY(i),pz=z+d*p.getZ(i)
  batch.positions.push(px,py,pz);batch.colors.push(color.r,color.g,color.b)
  batch.uv.push(.5+px/1.4,pz<-.15?.98:.5+py/1.4)
  batch.clothUV?.push(.5,.94)
 }
 for(let i=0;i<g.index!.count;i++)batch.indices.push(offset+g.index!.getX(i))
}
