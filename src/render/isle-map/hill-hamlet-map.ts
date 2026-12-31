import {hamletLanes,hillHamletMode,hillHamletHomes,hillYard} from '../../world/residents/club/hill-hamlet.ts'
import {backYard,hillLot,hillPlot,onPlot} from '../../world/build/plots.ts'
import {memberWorld} from '../../world/homes/house-lots.ts'
import type {Area} from './guides.ts'
import type {projection} from './shared.ts'
export function drawHillHamletMap(c:CanvasRenderingContext2D,{x,z,scale}:ReturnType<typeof projection>,occupied:Area[],label:(value:string,u:number,v:number)=>void,path:(points:readonly (readonly [number,number])[],ink:string,size:number)=>void){
 const mode=hillHamletMode()
 if(!mode)return
 c.fillStyle=mode===5?'#e0c58a66':'#b5d78f66';c.beginPath()
 if(mode===5)for(const {left,right,back,front} of [...hillPlot,backYard])for(let u=left;u<right;u+=2)for(let v=back;v<front;v+=2){if(onPlot(hillLot,u+1,v+1))c.rect(x(u),z(v),2*scale,2*scale)}
 else{const {left,right,back,front}=hillYard;c.rect(x(left),z(back),(right-left)*scale,(front-back)*scale)}
 c.fill()
 for(const lane of hamletLanes)path(lane,'#efd49d',2)
 const colors=['#b88c4e','#0d6a3c','#3f72ff']
 for(const [i,h] of hillHamletHomes.entries()){
  const u=x(h.x),v=z(h.z),w=i?3.5:5
  if(u<w||v<w||u>360-w||v>360-w)continue
  c.fillStyle='#fff9de';c.fillRect(u-w,v-2,w*2,5)
  c.fillStyle=colors[i]!;c.beginPath();c.moveTo(u-w-1,v-2);c.lineTo(u,v-w-3);c.lineTo(u+w+1,v-2);c.fill()
  occupied.push({u,v,w:w+1,h:w+3})
 }
 // In that world the three are members, with their names on their own homes.
 if(memberWorld()==='dkrc')return
 label(mode===5?'태영 예정':'태영',x(40),z(-128)-13)
 label('범진·서연',x(5.5),z(-100)-12)
}
