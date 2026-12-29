// What each kind of animal does with its day. Pure rules: the herd asks what
// comes next, and the figures know how each thing looks.
export type Kind='elephant'|'giraffe'|'zebra'|'deer'|'rhino'|'lion'|'tiger'|'bear'|'panda'|'flamingo'|'seal'
export type Act='stand'|'walk'|'graze'|'lie'|'sleep'|'sit'|'wave'|'eat'|'roll'|'stretch'|'feed'|'spray'|'browse'|'drink'|'oneleg'|'filter'|'preen'|'flap'|'swim'
type Turn=readonly [act:Act,weight:number,least:number,most:number]
/** `near`: what it does when somebody comes to see it. `shy`: steps away when they come closer than this. */
export type Habit={turns:readonly Turn[],roam:number,near:Act,shy:number,bolts?:boolean}
const grazer:readonly Turn[]=[['graze',5,8,18],['stand',2,3,7],['walk',5,0,0]]
export const habits:Record<Kind,Habit>={
 elephant:{turns:[['feed',5,9,18],['stand',2,3,7],['spray',1.5,5,6],['walk',4,0,0]],roam:9,near:'spray',shy:0},
 giraffe:{turns:[['browse',4,8,16],['stand',2,3,7],['drink',1.2,8,12],['walk',5,0,0]],roam:12,near:'stand',shy:0},
 zebra:{turns:[...grazer,['lie',.8,14,26]],roam:10,near:'stand',shy:3.4},
 deer:{turns:[...grazer,['lie',1.2,14,26]],roam:9,near:'stand',shy:4.2,bolts:true},
 rhino:{turns:[...grazer,['lie',1,14,26]],roam:8,near:'stand',shy:0},
 lion:{turns:[['lie',5,14,30],['sleep',3,14,30],['sit',2,8,14],['stretch',1,3.4,4],['stand',1,3,6],['walk',4,0,0]],roam:9,near:'sit',shy:0},
 tiger:{turns:[['lie',3,12,24],['sit',2,8,14],['stretch',1,3.4,4],['stand',1.5,3,6],['walk',7,0,0]],roam:11,near:'sit',shy:0},
 bear:{turns:[['sit',3,8,14],['graze',2,7,12],['wave',1.5,5,7],['sleep',1,12,20],['stand',1,3,6],['walk',5,0,0]],roam:9,near:'wave',shy:0},
 panda:{turns:[['eat',8,16,34],['roll',2,6,9],['sleep',1.5,12,20],['stand',.6,2,4],['walk',2,0,0]],roam:5,near:'eat',shy:0},
 flamingo:{turns:[['filter',5,8,16],['oneleg',4,12,26],['preen',2,5,8],['flap',.8,2.2,3],['walk',3,0,0]],roam:2.4,near:'stand',shy:1.6},
 seal:{turns:[['swim',1,60,90]],roam:4,near:'swim',shy:0}
}
/** The next thing to do, never the same thing twice in a row. `roll` gives numbers from 0 to 1. */
export function nextAct(kind:Kind,last:Act,roll:()=>number):{act:Act,time:number}{
 const turns=habits[kind].turns,open=turns.length>1?turns.filter(t=>t[0]!==last):turns
 let pick=roll()*open.reduce((s,t)=>s+t[1],0)
 for(const [act,weight,least,most] of open)if((pick-=weight)<=0)return {act,time:least+(most-least)*roll()}
 const [act,,least]=open.at(-1)!;return {act,time:least}
}
/** A seeded dice, so a herd is the same herd on every visit. */
export function dice(seed:number){let n=seed*7919%2147483646+17;return ()=>(n=n*16807%2147483647)/2147483647}
