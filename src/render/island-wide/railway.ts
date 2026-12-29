import * as T from 'three'
import {railCrossings,railLoop} from '../../world/island-rail/route.ts'
import {along,railAt,railLength} from '../../world/island-rail/line.ts'
import {inTunnel} from '../../world/island-rail/grade.ts'
import {deckLevel,setRailClock} from '../../world/island-rail/footing.ts'
import {nearStop,stops} from '../../world/island-rail/stops.ts'
import {railPoint} from '../../world/island-rail/seats.ts'
import {gateShut,trainAt} from '../../world/island-rail/timetable.ts'
import {platformScale,railScale} from '../../world/island-rail/size.ts'
import {railLevel} from '../../world/home.ts'
import {villageRailFence} from '../island-rail/village-fence.ts'
import {levelCrossing} from '../island-rail/crossing.ts'
import {engineDriver,type Driver} from '../island-rail/driver.ts'
import {tunnelMouth} from '../island-rail/portal.ts'
import {stationModels} from '../island-rail/stations/index.ts'
import {trackStretch,type RailPoint} from '../island-rail/track.ts'
import {islandTrain} from '../island-rail/train.ts'
import {coachInside,tunnelTube} from './tunnel.ts'
import {peephole} from './peephole.ts'

const step=48
// Where the line goes under the cliff and comes out again.
const under=railLoop.map(([x,z])=>along([x,z])).filter(s=>inTunnel(railAt(s).z)).sort((a,b)=>a-b)
export const tunnel={from:under[0]!,to:under[under.length-1]!} as const
export function railway(parent:T.Object3D){
 let behind=0,train:ReturnType<typeof islandTrain>|undefined,driver:Driver|undefined,inside:T.Object3D|undefined
 const see=peephole(),throats:T.Object3D[]=[],crossings:{root:T.Object3D,tick:(t:number,shut:number)=>void}[]=[],stations:{root:T.Object3D,tick:(t:number)=>void}[]=[]
 const stretch=(from:number,to:number,seed:number)=>{
  const path:RailPoint[]=[],n=Math.ceil(to-from)
  for(let i=0;i<=n;i++){const d=from+(to-from)*i/n,p=railAt(d);path.push([p.x,railLevel(d)+.02,p.z])}
  parent.add(trackStretch(path,seed))
 }
 const jobs=[
  ...Array.from({length:Math.ceil(railLength/step)},(_,i)=>()=>stretch(i*step,Math.min(railLength,(i+1)*step),i+1)),
  ()=>{parent.add(villageRailFence())},
  ...stops.map(s=>()=>{const m=stationModels[s.id]();m.root.scale.setScalar(platformScale);m.root.position.set(s.x,deckLevel(s),s.z);m.root.rotation.y=s.ry;see.open(m.root);parent.add(m.root);stations.push(m)}),
  ...railCrossings.map(c=>()=>{const d=along(c),p=railAt(d),m=levelCrossing();m.root.scale.setScalar(railScale);m.root.position.set(p.x,railLevel(d)+.02,p.z);m.root.rotation.y=p.yaw+Math.PI/2;parent.add(m.root);crossings.push(m)}),
  ...[tunnel.from,tunnel.to].map((d,i)=>()=>{const p=railAt(d),m=tunnelMouth(5+i);m.scale.setScalar(railScale);m.position.set(p.x,railLevel(d),p.z);m.rotation.y=p.yaw+(i?0:Math.PI);throats.push(m.getObjectByName('tunnel-dark')!);parent.add(m)}),
  ()=>{inside=tunnelTube(tunnel.from+1,tunnel.to-1);see.open(inside);parent.add(inside)},
  ()=>{train=islandTrain();see.open(train.root);parent.add(train.root)},
  ()=>{driver=engineDriver();train!.cars[0]!.root.getObjectByName('engine-footplate')!.add(driver.root)}
 ]
 return {
  build(){const next=jobs.shift();next?.();return !!next},
  tick(t:number,seconds:number,near:{x:number,y:number,z:number},riding:boolean){
   const now=trainAt(seconds)
   const within=riding&&coachInside(now.distance)
   if(inside)inside.visible=within
   for(const m of throats)m.visible=!within
   behind+=((riding||nearStop(near.x,near.z,3)?1:0)-behind)*.16;see.look(near,behind,riding?.9:.3,riding?1.6:1)
   crossings.forEach((c,i)=>c.tick(t,gateShut(i,seconds)))
   for(const s of stations)if(Math.hypot(s.root.position.x-near.x,s.root.position.z-near.z)<40)s.tick(t)
   if(!train)return
   // Nobody is stopped at a crossing before there is a train to wait for.
   setRailClock(seconds)
   const p=railAt(now.distance)
   // Out of sight in the cliff, unless you are on board.
   train.root.visible=riding||!inTunnel(p.z)||!inTunnel(railAt(now.distance-19).z)
   if(!train.root.visible)return
   train.tick(t,now.distance,now.speed,railPoint)
   driver?.tick(t,Math.min(1,now.speed/3),now.stop===undefined?0:1)
  }
 }
}
