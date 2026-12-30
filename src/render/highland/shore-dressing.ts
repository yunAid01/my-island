import {capeCoasts} from '../../world/homestead/capes.ts'
import {boardwalkY,longCoasts,nearLongLane} from '../../world/homestead/long-shore.ts'
import {nearHomeRoad,roadDeck} from '../../world/homestead/roads.ts'
import {dice,type Spot} from '../../world/homestead/wild-shore.ts'
import {coastGap} from '../../world/homes/home.ts'
import {span} from '../../world/harbor/harbor.ts'
import {joiner} from '../parts/house-kit.ts'
import {coastBed,rock,type Rock} from './shore-stairs-rocks.ts'

type Roll=()=>number
const blades=[0x7fa650,0x94b45a,0xa9bd68,0x6d9648]
const clear=(x:number,z:number)=>coastGap(x/span,z/span)<-1&&roadDeck(x,z)===undefined&&!nearHomeRoad(x,z,3.4)&&boardwalkY(x,z)===undefined&&!nearLongLane(x,z,1.2)
// Loose stones in the wash, where nobody can walk, and dune grass along the
// upper edge of the sand. Chance spaces and sizes them; the seed keeps them put.
export function shoreSites(line:readonly Spot[],seed:number){
 const roll=dice(seed),any=(a:number,b:number)=>a+(b-a)*(roll()+1)/2,stones:Rock[]=[],tufts:{x:number,y:number,z:number,size:number}[]=[]
 let stone=any(4,20),tuft=any(1,8)
 line.forEach(([x,z],i)=>{
  const [u,v]=line[(i+1)%line.length]!,step=Math.hypot(u-x,v-z)||1,nx=(v-z)/step,nz=-(u-x)/step
  stone-=step;tuft-=step
  if(stone<0){
   stone=any(9,38)
   for(let n=Math.round(any(1,4.4)),k=0;k<n;k++)stones.push(...boulder(x,z,nx,nz,any,k?.55:1))
  }
  if(tuft<0){
   tuft=any(2.5,13)
   // Walk up the sand until the first grass.
   for(const s of [-1,1])for(let d=2;d<13;d+=.5){
    const a=x+nx*s*d+any(-.4,.4),b=z+nz*s*d+any(-.4,.4),y=coastBed(a,b)
    if(y<-.75||y>-.2)continue
    if(clear(a,b))tufts.push({x:a,y,z:b,size:any(.6,1.15)})
    break
   }
  }
 })
 return {stones,tufts}
}
function boulder(x:number,z:number,nx:number,nz:number,any:(a:number,b:number)=>number,size:number):Rock[]{
 for(const s of [-1,1]){
  const d=any(.6,2.6),a=x+nx*s*d+any(-1.4,1.4),b=z+nz*s*d+any(-1.4,1.4),bed=coastBed(a,b)
  if(bed>-1.75||bed<-3.6||!clear(a,b))continue
  const w=any(.6,1.45)*size,h=Math.max(any(.45,.95)*size,(-1.5-bed)*.62)
  return [{x:a,z:b,w,h,d:any(.6,1.3)*size,y:bed+h*.55,yaw:any(-3,3),moss:false}]
 }
 return []
}
function grass(k:ReturnType<typeof joiner>,roll:Roll,{x,y,z,size}:{x:number,y:number,z:number,size:number}){
 for(let i=0;i<7;i++){
  const a=roll()*Math.PI,lean=.18+.3*Math.abs(roll()),h=size*(.62+.3*Math.abs(roll())),r=.14*size*Math.abs(roll())
  k.cone(blades[i%4]!,x+Math.sin(a)*(r+lean*h*.45),y+h*.42,z+Math.cos(a)*(r+lean*h*.45),.045,h,{rx:lean*Math.cos(a),rz:-lean*Math.sin(a)})
 }
}
// One mesh for each coast, so the far ones are culled whole.
export function shoreDressing(){
 return [...longCoasts.map(c=>c.line),...capeCoasts].map((line,i)=>{
  const k=joiner(640+i),{stones,tufts}=shoreSites(line,i+11),roll=dice(i+51)
  stones.forEach((s,j)=>rock(k,s,j));for(const t of tufts)grass(k,roll,t)
  return k.bake('shore-dressing-'+i)
 })
}
