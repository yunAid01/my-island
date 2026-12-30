// A heavily built islet: castle walls, towers, fences and garden pieces, laid by
// the same rules as in the game until close to the 500 pieces one islet can hold.
import {homeSites} from '../../src/world/homestead/sites.ts'
import {ground} from '../../src/world/travel/journey.ts'
import {encode} from '../../src/world/build/pieces.ts'
import {line,tryPiece} from '../../src/world/build/rules.ts'
import {buildSite} from '../../src/world/build/site.ts'
export function castle(owner){
 const h=homeSites[owner],floor=(x,z)=>ground('home',0,x,z),site=buildSite(floor),list=[]
 const world={role:owner,ground:floor,blocked:()=>false,people:[]}
 const put=p=>{if(list.length<480&&!tryPiece(site,world,p).error){site.put(p);list.push(p)}}
 const row=(code,a,b,tint=0)=>{for(const p of line(owner,site,{code,tint,x:0,z:0,turn:0},{x:h.x+a[0],z:h.z+a[1]},{x:h.x+b[0],z:h.z+b[1]},true))put(p)}
 for(const code of [7,10]){row(code,[-3,17],[-13,17]);row(code,[4,17],[12,17]);row(code,[-13,16],[-13,4])}
 for(const z of [26,30,34])for(const code of [0,2,3])row(code,[-20,z+code*.6],[24,z+code*.6],code%2)
 for(let i=0;i<200;i++)put({code:16+i%8,tint:0,x:h.x-22+(i%20)*2.3,z:h.z+20+Math.floor(i/20)*1.9,turn:i%16})
 return encode(owner,list)
}
