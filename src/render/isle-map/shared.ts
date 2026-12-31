import {worldNames} from '../online/island-storage.ts'
import {ids,names,type Region} from '../../world/land/terrain.ts'
import {expeditionScale} from '../../world/land/scale.ts'
import type {Pose} from '../../world/talk/pair.ts'
import type {Walk} from '../hud/autowalk.ts'

export type Point={x:number,z:number}
export type Actor={position:Point,visible:boolean}
export type Options={hidden?:(role:number)=>boolean,viewFir?:()=>void,players:readonly {root:Actor}[],active:()=>number,region:()=>Region,seed:()=>number,
 peer?:()=>Pose|null|undefined,role?:number,others?:()=>readonly Pose[],reset:()=>void,walk?:Walk,depart?:(index:number,alone:boolean)=>void,calendar?:()=>void}
export const title=(id:Region)=>names[ids.indexOf(id)]!
export const namesOf=worldNames
export const inks=['#006481','#c3345c','#aa3c81','#3c6d2b','#8a4d10']

export function projection(id:Region,town=false){
 const scale=town?2.25:id==='home'?.6:1.76/expeditionScale
 const x=(v:number)=>(id==='home'&&!town?174:180)+v*scale,z=(v:number)=>(town?145:id==='home'?183:180)+v*scale
 return {x,z,scale}
}

export function dot(c:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string){
 c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
}
