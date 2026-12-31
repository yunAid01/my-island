import {selectedWorld,seatNames} from '../online/island-storage.ts'
import {memberWorld} from '../../world/homes/house-lots.ts'
import {districtLanes,slopeLane} from '../../world/harbor/harbor-district.ts'
import {mainHomes} from '../../world/homes/main-homes.ts'
import {bathLanes} from '../../world/bathhouse/site.ts'
import {longLanes} from '../../world/homestead/long-shore.ts'
import {homeRoads} from '../../world/homestead/roads.ts'
import {railLoop} from '../../world/island-rail/route.ts'
import {gardenLane} from '../../world/talk/community.ts'
import {groves} from '../../world/homes/home.ts'
import {fields} from '../../world/farming/fields.ts'
import {meadows} from '../../world/farming/meadow.ts'
import {crossings,spot,tower} from '../../world/homestead/lighthouse.ts'
import {dot,projection} from './shared.ts'
import type {Area} from './guides.ts'
import {drawSportsMap} from './sports-map.ts'
import {drawHillHamletMap} from './hill-hamlet-map.ts'

export function drawHomeLandmarks(c:CanvasRenderingContext2D,{x,z,scale}:ReturnType<typeof projection>,span:number,town:boolean,occupied:Area[],label:(value:string,u:number,v:number)=>void,path:(points:readonly (readonly [number,number])[],ink:string,size:number)=>void){
  if(town){
   // Planted districts viewed at street scale, projected from the same lots.
   const patch=(a:number,b:number,w:number,h:number,ink:string)=>{
    c.beginPath();c.roundRect(x(a),z(b),w*scale,h*scale,11);c.fillStyle=ink;c.fill()
   }
   patch(-27,-10,46,11,'#c1df86')
   patch(-14,20,27,13,'#bbda82')
   patch(-40,9,70,11,'#c1dd7e')
  }
  // The roads home, the railway round the island and the four houses.
  for(const line of homeRoads)path(line,'#f4d997',town?7:4)
  path([...railLoop,railLoop[0]!],'#fff6e2',town?6:4);path([...railLoop,railLoop[0]!],'#7d6a63',town?2.6:1.6)
  for(const home of mainHomes){
    const u=x(home.x),v=z(home.z)
    if(u<14||u>346||v<26||v>346)continue
    c.fillStyle='#fff9e8';c.fillRect(u-9,v-3,18,11)
    c.fillStyle='#'+home.roof.toString(16).padStart(6,'0')
    c.beginPath();c.moveTo(u-12,v-3);c.lineTo(u,v-13);c.lineTo(u+12,v-3);c.fill()
    c.fillRect(u-2.5,v+1,5,7)
    occupied.push({u,v,w:13,h:12})
    const name=!memberWorld()&&selectedWorld()!=='kkuik'&&home.role<2?seatNames()[home.role]!:home.name
    if(name)label(name,u,v-21)
  }
  if(town){
   path([[0,-10],[0,44]],'#ffe1a5',12)
   dot(c,x(0),z(2),21,'#fff3bf');dot(c,x(0),z(2),19,'#ffd68a')
  }
  for(const side of [-1,1])path(gardenLane(side),'#f4d997',town?8:4)
  for(const [u,v] of groves){
   const a=x(u*span),b=z(v*span)
   c.fillStyle='#925742';c.fillRect(a-1,b-2,2,7)
   dot(c,a,b-3,5,'#2e9060');dot(c,a-1,b-5,3,'#51af65')
  }
  for(const m of meadows){
   c.fillStyle='#996746';c.fillRect(x(m.x)-6,z(m.z)-4,12,8)
   for(const side of [-1,0,1])dot(c,x(m.x)+side*3,z(m.z),1.25,'#dbf284')
  }
  label('들판',x(0),z(meadows[0].z)+(town?0:12))
  label('과수원',x(town?-36:-62),z(0)-13)
  c.fillStyle='#287758';c.fillRect(x(-32)-4,z(0)-5,9,10)
  dot(c,x(-32),z(0),2.5,'#ff7966')
  for(const line of [...districtLanes,slopeLane,...longLanes,...bathLanes])path(line,'#efd49d',town?5:3)
  drawSportsMap(c,{x,z,scale},town,path)
  for(const b of crossings)path([0,b.long].map(s=>{const p=spot(b,s);return [p.x,p.z] as const}),'#f1e3c4',town?5:3)
  if(!town){
   // The lighthouse, red and cream.
   const u=x(tower.x),v=z(tower.z)
   for(const [w,y,h,ink] of [[5,-1,3,'#d34437'],[4.6,-4,3,'#fff6e2'],[4.2,-7,3,'#d34437'],[3,-10,3,'#fff6e2'],[2,-12.5,2.5,'#eab54c']] as const){c.fillStyle=ink;c.fillRect(u-w,v+y,w*2,h)}
   c.fillStyle='#d34437';c.beginPath();c.moveTo(u-3,v-12.5);c.lineTo(u,v-16);c.lineTo(u+3,v-12.5);c.fill()
   occupied.push({u,v:v-7,w:6,h:10})
  }
  drawHillHamletMap(c,{x,z,scale},occupied,label,path)
  for(const field of fields){
   const a=x(field.x),b=z(field.z)
   c.fillStyle='#fff3d4';c.fillRect(a-5,b-4,10,8)
   c.fillStyle='#925742';c.fillRect(a-4,b-3,8,6)
   for(const side of [-1,1])dot(c,a+1.7*side,b-1,1.65,'#bdf369')
  }
}
