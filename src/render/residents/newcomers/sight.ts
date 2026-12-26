// How many newcomers are drawn, and how far away. Phones and the low setting
// keep to the few people right around the player.
export type Sight={most:number,reach:number}
export function sightRules():Sight{
 if(typeof document==='undefined')return {most:6,reach:26}
 const low=innerWidth<700||document.getElementById('graphicsQuality')?.dataset.tier==='low'
 return low?{most:3,reach:17}:{most:6,reach:28}
}
// Nearest first; whoever is already there gets a little credit, so nobody
// blinks in and out at the edge. From the map, with nobody ashore, a computer
// shows everyone and a phone leaves them out.
export function inSight(far:readonly number[],shown:boolean[],{most,reach}:Sight,ashore:boolean){
 if(!ashore){shown.fill(most>=far.length);return shown}
 const rank=far.map((d,i)=>({i,d:d-(shown[i]?3:0)})).sort((a,b)=>a.d-b.d)
 for(const [k,{i,d}] of rank.entries())shown[i]=k<most&&d<reach
 return shown
}
