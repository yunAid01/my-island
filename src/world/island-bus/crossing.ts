import {railScale} from '../island-rail/size.ts'
import {gateShut} from '../island-rail/timetable.ts'
import {standAt} from './bay.ts'
import {busLength,type Way} from './lane.ts'
import type {Road} from './road.ts'
import type {Trip} from './trip.ts'

// A bus waits in front of the arms of the level crossing, and only sets out over
// the rails when it will have left them before the arms begin to fall.
const arms=2.35*railScale+.55
export function gateAhead(i:number,r:Road,way:Way,{d,v}:Trip,clock:number|undefined){
 const middle=(way>0?r.gate:r.length-r.gate)-standAt,stop=middle-arms-busLength/2,left=stop-d
 if(clock===undefined||r.gate<0||left<-.35||left>32)return Infinity
 const over=(middle+arms+busLength/2-d)/Math.max(v,4)
 for(let t=0;t<over+.5;t+=.5)if(gateShut(i,clock+t)>0)return Math.max(0,left)
 return Infinity
}
