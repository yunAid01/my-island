import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {ship} from '../../world/cruise/route.ts'
import {westStationLayout} from '../../world/homestead/station-layout.ts'
import {shipAt} from '../../world/cruise/timetable.ts'
import {yard} from '../boats/boat-form.ts'
import {fleet} from './fleet.ts'
import {swingGate} from './liner.ts'
import {waitingQuay} from './quay.ts'
import {paint} from './paint.ts'
import {cruiseRide} from './ride.ts'

type Gate={side:number,lower:(down:number)=>void}
// The ships of the island, their gangways and the ride on them. Built once the
// rest of the island stands.
export function cruise(home:T.Object3D,notice:(text:string)=>void){
 const ride=cruiseRide(notice)
 let ships:ReturnType<typeof fleet>|undefined,ladder:T.Object3D|undefined,down=0,clock=0
 return {ride,
  build(){
   if(ships||!westStationLayout())return false
   const root=new T.Group();root.name='island-cruise';root.scale.set(1/span,1/rise,1/span);home.add(root)
   ships=fleet(root);ladder=sideLadder(root);waitingQuay(root);return true
  },
  tick(seconds:number,gates:readonly Gate[]|undefined){
   if(!ships)return
   const dt=Math.min(.2,Math.max(0,seconds-clock)),calls=[0,1].map(i=>shipAt(i,seconds));clock=seconds
   ships.tick(seconds)
   // Bridges come down a moment after a ship ties up and lift before it leaves.
   const ready=(port:string)=>calls.some(s=>s.port===port&&s.left>2.2)
   down+=((ready('hill')?1:0)-down)*Math.min(1,dt*2.4);if(!dt&&!down)down=ready('hill')?1:0
   for(const g of gates??[])g.lower(g.side>0?down:1)
   // Her own gate stands open as long as a gangway lies there.
   calls.forEach((s,i)=>swingGate(ships!.ships[i]!,1,s.port==='hill'?down:0));swingGate(ships.ships[2]!,-1,1)
   ladder!.visible=ready('front')
  }
 }
}
// Steps along the hull down to the front pier, on the side away from the fruit stall.
function sideLadder(root:T.Object3D){
 const y=yard(),g=new T.Group(),top=ship.sea+4,foot=-.52,run=3.6,n=9
 for(let i=0;i<n;i++)y.put(new T.BoxGeometry(run/n+.06,.07,.72),i%2?0xd3a06b:0xc58a55,[.5+(i+.5)*run/n,foot+(i+1)*(top-foot)/(n+1),142.9])
 y.put(new T.BoxGeometry(1.3,.09,.95),paint.oak,[-.15,foot,142.75]);y.put(new T.BoxGeometry(1.1,.09,1),paint.oak,[4.65,top,142.95])
 for(const s of [-1,1]){const z=142.9+s*.37;y.tube(paint.white,[[.4,foot,z],[4.1,top-.05,z]],.05,6);y.tube(paint.gold,[[.4,foot+.95,z],[4.1,top+.92,z],[5.1,top+.92,z]],.035,6);for(let i=0;i<5;i++){const k=i/4;y.tube(paint.white,[[.4+3.7*k,foot+k*(top-foot),z],[.4+3.7*k,foot+.95+k*(top-foot),z]],.028,5)}}
 y.launch(g,.6);g.scale.x=-1;root.add(g);g.name='cruise-ladder';return g
}
