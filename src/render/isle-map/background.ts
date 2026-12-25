import {selectedWorld,seatNames} from '../island-storage.ts'
import {districtLanes} from '../../world/harbor-district.ts'
import {spanFor} from '../../world/scale.ts'
import {islandPaths} from '../../world/island-paths.ts'
import {height,type Region} from '../../world/terrain.ts'
import {harbor,rise} from '../../world/harbor.ts'
import {peaks} from '../../world/sky.ts'
import {ground} from '../../world/journey.ts'
import {settle,gardenLane,gardenSpur} from '../../world/community.ts'
import {groves} from '../../world/home.ts'
import {fields} from '../../world/fields.ts'
import {meadows} from '../../world/meadow.ts'
import {depthAt} from '../../world/basins.ts'
import {exhibit} from '../../world/waters.ts'
import {dot,projection} from './shared.ts'
import {mapGuides,type Area} from './guides.ts'

const palette={
 home:['#b0d979','#7abd73','#55a273'],sky:['#d6edaa','#a3dc9f','#8bcfa7'],
 deep:['#798bc6','#69b7bb','#72dbcb'],ice:['#d8f5fa','#9ed6eb','#fbffff'],
 lava:['#ae7770','#82596b','#ed9668'],moon:['#b6abc9','#8d80b4','#dad0dd'],
 amazon:['#8dcc88','#4baf80','#278873'],desert:['#f4d48a','#e9b167','#d79254'],
 squirrel:['#ebc165','#db914a','#c7753e']
} as const

export function paper(id:Region,seed:number,town=false,mini=false){
 const span=spanFor(id)
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=mini?360:720
 const c=sheet.getContext('2d')!,{x,z,scale}=projection(id,town)
 if(!mini)c.scale(2,2)
 const space=id==='moon'
 c.fillStyle=space?'#434364':id==='sky'?'#84c4e4':id==='deep'?'#295b83':'#58bbc3'
 c.fillRect(0,0,360,360)
 c.lineCap='round'
 for(let i=0;i<82;i++){
  const u=(i*177.6)%360,v=i*83%360
  c.strokeStyle='#ffffff50';c.lineWidth=1.4;c.beginPath();c.moveTo(u,v)
  c.quadraticCurveTo(u+3,v+3,u+6,v);c.quadraticCurveTo(u+9,v+3,u+12,v);c.stroke()
 }
 // Sample the same terrain seed used for walking. Cache this layer while the pins move.
 const tints=palette[id]
 const step=mini?3:1
 for(let j=0;j<360;j+=step){
  const b=(j-z(0))/scale
  for(let i=0;i<360;i+=step){
   const a=(i-x(0))/scale
   const high=id==='sky'?ground(id,seed,a,b):height(id,a/span,b/span,seed)
   if(high===null||high<(space?-1.13:-.7)&&id!=='deep')continue
   if(id==='deep'&&Math.hypot(a,b)>11.6*span)continue
   const ink=depthAt(id,a,b)?'#4aaace':id==='sky'?tints[high>3.5*rise?0:high>2*rise?1:2]:
    high<-.37&&id!=='deep'&&!space?'#ffe1a0':
    high>2?tints[2]:high>.57?tints[1]:tints[0]
   c.fillStyle=ink;c.fillRect(i,j,step,step)
  }
 }
 const occupied:Area[]=[]
 function label(value:string,u:number,v:number){
  if(mini&&value!=='N')return
  c.font=town&&value.length===2?'800 10.5px system-ui,sans-serif':'800 12px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
  occupied.push({u,v,w:c.measureText(value).width/2+2,h:9})
  c.lineWidth=4;c.strokeStyle='#fff9de';c.strokeText(value,u,v)
  c.fillStyle='#285856';c.fillText(value,u,v)
 }
 function path(points:readonly (readonly [number,number])[],ink:string,size:number){
  c.beginPath();c.lineWidth=size;c.strokeStyle=ink
  for(const [a,b] of points)c.lineTo(x(a),z(b))
  c.stroke()
 }
 if(id==='home'){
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
 if(id!=='home'){
  c.lineJoin='round'
  const paths=islandPaths(id,seed)
  for(const [ink,width] of [['#875a4399',5.6],['#fff1bf',3.74]] as const)
   for(const line of paths.lines)path(line.map(p=>[p.x,p.z]),ink,width)
  for(const {goal} of paths.stops)dot(c,x(goal.x),z(goal.z),3,'#fff5d4')
 }
 if(id==='sky')for(const [a,b] of peaks){
  if(a===-1)continue
  const at=(t:number)=>[((a+1)*t-1)*span,((b+1)*t-1)*span] as const
  path([at(.42),at(.84)],'#e6a549',4)
  c.setLineDash([1,3]);path([at(.42),at(.84)],'#fff8cd',3);c.setLineDash([])
 }
 if(id==='home'||id==='amazon'){
  const mid=id==='home'?-11.5*span:0,w=(id==='home'?3.5:2.84)*span
  const bridge=[[mid-w,0],[mid+w,0]] as const
  path(bridge,'#a66b47',6);path(bridge,'#ffda8e',3)
 }
 for(const p of settle(id,seed).residents){
  const u=x(p.x),v=z(p.z-1.45)
  occupied.push({u,v,w:4,h:5})
  c.fillStyle='#fff3d4';c.fillRect(u-3,v-2,6,5)
  if(town){
   c.fillStyle='#fff5dc';c.fillRect(u-7,v-3,14,10)
   label(p.name,u,v-17)
   path([[p.x,p.z],[p.x,p.z+2.88]],'#ffe7b4',4)
   c.fillStyle=({'경민':'#319667','수빈':'#c85440','서영':'#228f95','효선':'#eb4783','혜린':'#71af24'} as Record<string,string>)[p.name]??'#bc5940'
   c.fillRect(u-2,v+1,4,6)
   c.beginPath();c.moveTo(u-9,v-2);c.lineTo(u,v-10);c.lineTo(u+9,v-2);c.fill()
   continue
  }
  c.fillStyle=p.name==='효선'?'#f06caa':p.name==='혜린'?'#71af24':'#bc5940'
  c.beginPath();c.moveTo(u-4,v-1);c.lineTo(u,v-5);c.lineTo(u+4,v-1);c.fill()
 }
 const port=harbor(id,seed)
 occupied.push({u:x(port.x),v:z((port.start+port.end)/2),w:3,h:Math.abs(z(port.end)-z(port.start))/2})
 path([[port.x,port.start],[port.x,port.end]],'#b76a42',5)
 path([[port.x,port.start],[port.x,port.end]],'#ffcb80',2)
 if(!town&&id==='home')label('부두',x(port.x)+19,z(port.end)-7)
 label('N',334,19)
 c.fillStyle='#fff4bf';c.beginPath();c.moveTo(334,29);c.lineTo(341,47);c.lineTo(334,43);c.lineTo(327,47);c.fill()
 return {sheet,occupied,guides:mini?[]:mapGuides(id,seed)}
}
