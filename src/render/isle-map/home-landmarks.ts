import {selectedWorld,seatNames} from '../island-storage.ts'
import {districtLanes} from '../../world/harbor-district.ts'
import {gardenLane,gardenSpur} from '../../world/community.ts'
import {groves} from '../../world/home.ts'
import {fields} from '../../world/fields.ts'
import {meadows} from '../../world/meadow.ts'
import {exhibit} from '../../world/waters.ts'
import {aquariumAnnex} from '../../world/fishing/aquarium/aquarium-annex.ts'
import {dot,projection} from './shared.ts'
import type {Area} from './guides.ts'

export function drawHomeLandmarks(c:CanvasRenderingContext2D,{x,z,scale}:ReturnType<typeof projection>,span:number,town:boolean,occupied:Area[],label:(value:string,u:number,v:number)=>void,path:(points:readonly (readonly [number,number])[],ink:string,size:number)=>void){
  if(town){
   // Planted districts viewed at street scale, projected from the same lots.
   const patch=(a:number,b:number,w:number,h:number,ink:string)=>{
    c.beginPath();c.roundRect(x(a),z(b),w*scale,h*scale,11);c.fillStyle=ink;c.fill()
   }
   patch(-31,-31,62,20,'#92ca73')
   patch(-27,-10,46,11,'#c1df86')
   patch(-14,20,27,13,'#bbda82')
   patch(-40,9,70,11,'#c1dd7e')
   for(const side of [-1,1]){
    const u=x(side*4*span),v=z(-4*span)
    c.fillStyle='#fff9e8';c.fillRect(u-9,v-3,18,11)
    c.fillStyle=side<0?'#d45941':'#218479'
    c.beginPath();c.moveTo(u-12,v-3);c.lineTo(u,v-13);c.lineTo(u+12,v-3);c.fill()
    c.fillRect(u-2.5,v+1,5,7)
    occupied.push({u,v,w:13,h:12})
    label(selectedWorld()!=='kkuik'?seatNames()[side<0?0:1]:side<0?'윤꾸익':'박꾸익',u,v-21)
   }
   path([[0,-10],[0,44]],'#ffe1a5',12)
   dot(c,x(0),z(2),21,'#fff3bf');dot(c,x(0),z(2),19,'#ffd68a')
  }
  for(const side of [-1,1])path(gardenLane(side),'#f4d997',town?8:4)
  path(gardenSpur,'#f4d997',town?6:3)
  for(const [u,v] of groves){
   const a=x(u*span),b=z(v*span)
   c.fillStyle='#925742';c.fillRect(a-1,b-2,2,7)
   dot(c,a,b-3,5,'#2e9060');dot(c,a-1,b-5,3,'#51af65')
  }
  label('박물관 · 수족관',x(exhibit.x)+12,z(exhibit.z)-6)
  dot(c,x(aquariumAnnex.x),z(aquariumAnnex.z),3,'#49aabd');label('항구 수족관 입구',x(aquariumAnnex.x)+10,z(aquariumAnnex.z)-8)
  for(const m of meadows){
   c.fillStyle='#996746';c.fillRect(x(m.x)-6,z(m.z)-4,12,8)
   for(const side of [-1,0,1])dot(c,x(m.x)+side*3,z(m.z),1.25,'#dbf284')
  }
  label('들판',x(0),z(meadows[0].z)+(town?0:12))
  label('과수원',x(town?-36:-62),z(0)-13)
  c.fillStyle='#287758';c.fillRect(x(-32)-4,z(0)-5,9,10)
  dot(c,x(-32),z(0),2.5,'#ff7966')
  for(const line of districtLanes)path(line,'#efd49d',town?5:3)
  for(const field of fields){
   const a=x(field.x),b=z(field.z)
   c.fillStyle='#fff3d4';c.fillRect(a-5,b-4,10,8)
   c.fillStyle='#925742';c.fillRect(a-4,b-3,8,6)
   for(const side of [-1,1])dot(c,a+1.7*side,b-1,1.65,'#bdf369')
  }
}
