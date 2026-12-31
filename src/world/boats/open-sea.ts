import {builtFloor} from '../build/places.ts'
import {quaySolid,tallShip} from '../harbor-town/quay.ts'
import {berths} from '../harbor/marina.ts'
import {rise,span} from '../harbor/harbor.ts'
import {homeHeight} from '../homes/home.ts'
import {ground} from '../travel/journey.ts'
import {waterparkReserved} from '../waterpark/waterpark.ts'
import {farOut,farWater} from './far-water.ts'
import {jettyFloor} from './moorings.ts'
import {underBridge} from '../homestead/lighthouse.ts'

// Where a small boat floats round 꾸익섬: enough water under the keel, no bridge
// or pier overhead, and clear of everything that stands in the harbours.
type Box=readonly [left:number,right:number,back:number,front:number]
/** The seabed has to lie this deep; the surface is at -1.96. */
export const keel=-2.45
export const seaLimit={x:317,z:231} as const
const moon=berths.find(b=>b.id==='moon')!
const boxes:readonly Box[]=[
 // The front pier with its stage, the row of travel ships and the tall ship.
 [-7,7,88,144],[berths[0]!.x-3.4,berths.at(-1)!.x+3.4,117,berths[0]!.z+5.2],[moon.x-2.2,moon.x+2.2,117,147],[tallShip.x-12,tallShip.x+12,tallShip.z-4.6,tallShip.z+4.6],
 // The high pier of 언덕항구, its light, and the liner that waits beside it.
 [-56,-49.5,-164.5,-90],[-107,-49,-164.5,-156],[-101,-65,-157.6,-148.4]
]
const known=new Map<number,boolean>()
function firm(x:number,z:number){
 if(farOut(x,z).out>farWater.end)return true
 if(homeHeight(x/span,z/span)*rise>keel)return true
 // The bridges to the lighthouse stand on arches high enough for every boat.
 const arch=underBridge(x,z);if(arch!==undefined)return !arch
 if(ground('home',0,x,z)!==null||quaySolid(x,z)||waterparkReserved(x,z))return true
 return boxes.some(([l,r,b,f])=>x>l&&x<r&&z>b&&z<f)
}
export function seaBlocked(x:number,z:number){
 if(Math.abs(x)>seaLimit.x||Math.abs(z)>seaLimit.z)return true
 if(builtFloor(x,z)!==undefined||jettyFloor(x,z)!==undefined)return true
 const i=Math.round(x*2),j=Math.round(z*2),key=(i+700)*1500+j+700
 let shut=known.get(key)
 if(shut===undefined){if(known.size>40000)known.clear();shut=firm(i/2,j/2);known.set(key,shut)}
 return shut
}
