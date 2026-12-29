import {doorPaths,homeRoads} from '../../world/homestead/roads.ts'
import {longLanes} from '../../world/homestead/long-shore.ts'
import {seaTerrace} from '../../world/homestead/sea-bench.ts'
import {homeSites} from '../../world/homestead/sites.ts'
import {courtEdge,hallCourts} from '../../world/harbor-town/cape-halls.ts'
import {laidRoad} from './laid-road.ts'

// The road of one home, from its level crossing to the door and the beach.
export function homeRoad(role:number){
 const road=homeRoads[role]!,h=homeSites[role]!
 // The road down the arm on the same side forks from this one, in one paving.
 const fork=h.z>0?longLanes[role]:undefined,rounds=[(x:number,z:number)=>Math.hypot(x-h.x+Math.sign(h.x)*.8,z-h.z-15)-2.3]
 if(fork){const [u,v]=fork.at(-1)!;rounds.push((x,z)=>Math.hypot(x-u,z-v)-2.1);if(role===1)for(const c of hallCourts)rounds.push((x,z)=>courtEdge(c,x,z))}
 const root=laidRoad([{line:road,half:1.25},{line:doorPaths[role]!,half:.95},...(fork?[{line:fork,half:1.25}]:[])],rounds,[[h.x,h.z+4]],(x,z)=>Math.hypot(x-seaTerrace.x,z-seaTerrace.z)>seaTerrace.r-.2)
 root.name='home-road-'+role
 return root
}
