// 미래도시 signals and crossings, shared by traffic, walkers and the scene.
// Two junctions on the spine road: the avenue T and the street crossroads.
import {cityRoads} from './city-district.ts'

export type Junction='avenue'|'street'
export type SignalGroup='main'|'side'
export type Signal='green'|'yellow'|'red'

// One cycle: main road green, yellow, all-red, side road green, yellow, all-red.
export const signalCycle=30
const phase={mainGreen:15,yellow:3,clear:1,sideGreen:7}
export const junctions:Record<Junction,{x:number,z:number,offset:number}>={
 avenue:{x:cityRoads.spine,z:cityRoads.avenue,offset:0},
 street:{x:cityRoads.spine,z:cityRoads.street,offset:9}
}
export function signalAt(t:number,j:Junction,g:SignalGroup):Signal{
 const c=((t-junctions[j].offset)%signalCycle+signalCycle)%signalCycle
 const {mainGreen,yellow,clear,sideGreen}=phase
 const side0=mainGreen+yellow+clear
 const u=g==='main'?c:c-side0,green=g==='main'?mainGreen:sideGreen
 if(u>=0&&u<green)return 'green'
 if(u>=green&&u<green+yellow)return 'yellow'
 return 'red'
}
// Pedestrians cross a road while its traffic is held; the walk light
// flashes for the last four seconds of that time.
export function walkAt(t:number,j:Junction,across:SignalGroup):'walk'|'flash'|'stop'{
 const other:SignalGroup=across==='main'?'side':'main'
 if(signalAt(t,j,other)!=='green')return 'stop'
 const c=((t-junctions[j].offset)%signalCycle+signalCycle)%signalCycle
 const end=other==='main'?phase.mainGreen:signalCycle-phase.yellow-phase.clear
 return end-c<=4?'flash':'walk'
}

// Zebra crossings: centre, the road they cross (alongX: traffic runs along x),
// half the road width, and the signal that lets people across (none: free).
export type Crosswalk={x:number,z:number,alongX:boolean,half:number,signal?:[Junction,SignalGroup]}
const {avenue,street,spine,half}=cityRoads
export const crosswalks:readonly Crosswalk[]=[
 {x:-6,z:avenue,alongX:true,half,signal:['avenue','main']},
 {x:6,z:avenue,alongX:true,half,signal:['avenue','main']},
 {x:-14,z:avenue,alongX:true,half},
 {x:spine,z:-13,alongX:false,half,signal:['avenue','side']},
 {x:-5.5,z:street,alongX:true,half:2,signal:['street','main']},
 {x:5.5,z:street,alongX:true,half:2,signal:['street','main']},
 {x:24,z:street,alongX:true,half:2},
 {x:spine,z:9.5,alongX:false,half,signal:['street','side']},
 {x:spine,z:18.6,alongX:false,half,signal:['street','side']}
]
// Inside the striped area of a crossing (4 m wide along the road).
export const onCrosswalk=(c:Crosswalk,x:number,z:number,margin=0)=>c.alongX
 ?Math.abs(x-c.x)<2+margin&&Math.abs(z-c.z)<c.half+margin
 :Math.abs(z-c.z)<2+margin&&Math.abs(x-c.x)<c.half+margin
// On the carriageway (kerb to kerb) of the avenue, the street or the spine road.
export const onRoadway=(x:number,z:number)=>Math.abs(x)<92&&(Math.abs(z-avenue)<half||Math.abs(z-street)<2)
 ||Math.abs(x-spine)<half&&z>avenue&&z<38.4
