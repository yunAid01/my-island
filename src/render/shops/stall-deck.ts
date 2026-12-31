import {joiner} from '../parts/house-kit.ts'

const wood=0x8f4a35
// The floor under the counter on 꾸익섬. The travel islands lay theirs in
// `sea/dock`, in the timber of their own pier.
export function homeStallDeck(accent:number){
 const d=joiner(17)
 for(let i=-3;i<=3;i++)d.box(0xd5a066,0,-.14,i*.49,3.48,.27,.47,undefined,.08)
 for(const x of [-1.32,1.32])for(const z of [-1.33,1.33]){
  d.pole(wood,x,-1.95,z,.13,4.4);d.box(accent,x,.16,z,.27,.1,.27);d.pole(0xd9c08c,x,.02,z,.15,.09)
 }
 return d.bake('stall-deck')
}
