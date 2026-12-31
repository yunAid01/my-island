// A tidy pair of halls for the checks and studios: a stone path up the middle,
// beds on both sides, a fountain at the end, and twenty donated insects.
import {bugsFrom,goodsFrom} from '../src/world/halls/save.js'
import {setDown} from '../src/world/halls/layout.ts'
import {ensureHalls,stow} from '../src/world/halls/market.ts'
import {plants} from '../src/world/halls/plants.ts'
import {settlement} from '../src/world/land/settlement.ts'
export const given=()=>({total:Array(24).fill(1),counts:Array.from({length:24},(_,i)=>i>19?1:0),donated:Array.from({length:20},(_,i)=>i),ready:Array(24).fill(0)})
export const sampleHome=()=>{const s=settlement(null);s.insects=given();plant(s);return s}
const old=Date.now()-86400000*2
export function plant(s){
 const put=(hall,kind,x,z,turn=0)=>{stow(s,kind,1);return setDown(s,hall,kind,x,z,turn,old)}
 ensureHalls(s)
 for(let i=0;i<9;i++)put('garden',goodsFrom,.25*(i%2?1:-1),4.75-i*.75)
 put('garden',goodsFrom+7,0,-4.5);put('garden',goodsFrom+5,0,2.5)
 for(const [i,p] of plants.entries()){const side=i%2?1:-1,n=Math.floor(i/2);put('garden',p.kind,side*(2.5+(n%4)*2.1),-7+Math.floor(n/4)*2.05)}
 put('garden',goodsFrom+6,5.5,6.25);put('garden',goodsFrom+2,8,6.25,0);put('garden',goodsFrom+3,-1.5,3.75);put('garden',goodsFrom+3,1.75,3.75)
 s.insects.donated.forEach((id,i)=>setDown(s,'bugs',bugsFrom+id,(i%2?1:-1)*(2+(i>>1)%4*2.2),-6.5+Math.floor((i>>1)/4)*3.5,0,old))
 for(const [kind,x,z] of [[14,0,-3.5],[15,0,-7],[13,3.25,4.5],[12,6,4.5],[8,-2,-1.5],[10,-4.25,-1.25],[10,4.25,-1.25],[11,8.5,4.5],[9,-1.75,3],[9,1.75,3]])put('bugs',goodsFrom+kind,x,z)
 for(const [kind,x,z] of [[0,-6.5,-1.5],[1,6.5,-1.5],[2,-8.5,-1.5],[5,8.5,-1.5]])put('bugs',kind,x,z)
}
