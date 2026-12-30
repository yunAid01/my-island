import * as T from 'three'
import type {DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {cord,lid,panel,plain,type Shell,type Spot} from './surface.ts'
import {print,sliced} from './t1-mark.ts'
import {teamMarks} from './team-marks.ts'

// Team sets on the shells of the T1 shirt and jacket.
const turn=Math.PI/180,{lerp}=T.MathUtils,round=2*Math.PI
const band=(p:T.Group,s:Shell,color:number,low:number,high:number,lift:number)=>
 panel(p,s,color,u=>[0,lerp(low,high,u)],u=>[round,lerp(low,high,u)],2,40,lift)
const points=(flat:readonly number[])=>Array.from({length:flat.length/2},(_,i)=>[flat[2*i]!,flat[2*i+1]!] as const)
// Worn on the left chest like the T1 mark.
function mark(p:T.Group,s:Shell,team:NonNullable<DesignerOutfit['team']>,x:number,y:number,width:number){
 teamMarks[team].forEach(([color,shapes],i)=>print(p,s,sliced(shapes.map(drawn=>drawn.map(points))),color,x,y,width,.007+.0022*i))
}
export function teamShirt(p:T.Group,s:Shell,o:DesignerOutfit){
 plain(p,s,o.color,16);lid(p,s,o.color)
 for(const k of [-1,1])cord(p,s,o.trim,.0085,[[26,.895],[44,.80],[66,.70]].map(([a,y])=>[a!*k*turn,y!] as Spot))
 band(p,s,o.trim,.425,.475,.006);band(p,s,0xf6f4f2,.495,.51,.006)
 mark(p,s,o.team!,.17,.665,.25)
}
// Windbreaker: a bright yoke falling from the zip to the arms, edged in white.
const edge=(a:number)=>{const side=Math.min(1,Math.min(a,round-a)/(80*turn));return .815-.125*side}
export function teamYoke(p:T.Group,s:Shell,o:DesignerOutfit){
 panel(p,s,o.trim,u=>[u*round,.886],u=>[u*round,edge(u*round)],48,4,.007)
 cord(p,s,o.accent,.0095,Array.from({length:48},(_,i)=>[i*round/48,edge(i*round/48)] as Spot),1,true)
 mark(p,s,o.team!,.195,.615,.235)
}
export function teamSleeve(p:T.Group,s:Shell,o:DesignerOutfit){
 panel(p,s,o.trim,u=>[u*round,.575],u=>[u*round,.10],24,7,.018)
 cord(p,s,o.accent,.028,Array.from({length:20},(_,i)=>[i*round/20,.10] as Spot),1,true)
}
