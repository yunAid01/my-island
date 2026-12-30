import {depthAt} from '../land/basins.ts'
import {habitat} from '../land/biome.ts'
import {settle} from '../talk/community.ts'
import {harbor} from '../harbor/harbor.ts'
import {ground} from './journey.ts'
import type {IslandId} from '../land/islands.ts'

const keys=['arena','house','plot'] as const
type Key=typeof keys[number]
type Point={x:number,z:number}
export type RetreatSites=Record<Key,Point>
const size={arena:[3.6,1.6],house:[2,1.5],plot:[1.2,1]} as const

export function retreatBlocked(sites:RetreatSites,x:number,z:number){
 return keys.some(k=>Math.abs(x-sites[k].x)<size[k][0]+.25&&Math.abs(z-sites[k].z)<size[k][1]+.25)
}
export function retreatReserved(sites:RetreatSites,x:number,z:number){
 return keys.some(k=>{
  const dx=x-sites[k].x,dz=z-sites[k].z
  // Leave the near side of the default oblique camera clear of tall scenery.
  return Math.abs(dx)<size[k][0]+3&&Math.abs(dz-1)<size[k][1]+3.7||
   dz>=0&&dz<13&&Math.abs(dx-dz*.53)<size[k][0]+3.5
 })
}
export function nearRetreat(sites:RetreatSites,x:number,z:number){
 return keys.find(k=>Math.abs(x-sites[k].x)<2.1&&z-sites[k].z>size[k][1]+.24&&z-sites[k].z<4.15)
}

// Positions are in world metres. Keep the pier corridor and every front step clear.
const cache=new Map<string,RetreatSites>()
export function retreatSites(id:IslandId,seed:number):RetreatSites{
 const key=id+'/'+seed
 const known=cache.get(key)
 if(known)return known
 const dock=harbor(id,seed),{residents,wild}=settle(id,seed)
 const actors=[...wild,...habitat(id,seed).filter(p=>p.index<=2||id==='deep'&&p.index===5)]
 const used=residents.map(p=>({x:p.x,z:p.z-1.45,w:2,d:1.6}))
 function choose(kind:Key){
  const [w,d]=size[kind]
  let best:Point|undefined,score=Infinity
  for(let row=0;row<22;row++)for(let col=-16;col<=16;col++){
   const x=dock.x+col*1.6,z=dock.start-4.8-row*1.6
   if(Math.abs(x-dock.x)<w+2.8||used.some(p=>Math.abs(p.x-x)<w+p.w+2&&Math.abs(p.z-z)<d+p.d+4))continue
   const target=kind==='plot'?used[used.length-1]!:{x:dock.x,z:dock.start}
   const distance=Math.hypot(x-target.x,z-target.z)
   if(distance*.018>=score)continue
   if(actors.some(p=>Math.abs(p.x-x)<w+1&&Math.abs(p.z-z-.8)<d+1.85))continue
   const variation=relief(id,seed,x,z,w,d)
   const cost=variation+distance*.018
   if(cost<score&&onLand(id,seed,x,z,w,d)){score=cost;best={x,z}}
  }
  if(!best)throw Error('No '+kind+' site for '+key)
  used.push({...best,w,d})
  return best
 }
 const sites={arena:choose('arena'),house:choose('house'),plot:choose('plot')}
 cache.set(key,sites)
 return sites
}
// The sky islands have a scalloped coastline. Check between the corners too.
function onLand(id:IslandId,seed:number,x:number,z:number,w:number,d:number){
 const dry=(u:number,v:number)=>ground(id,seed,u,v)!==null&&!depthAt(id,u,v)
 for(let i=-12;i<=12;i++)for(const v of [-d,d,2.6]){
  if(!dry(x+w*i/12,z+v))return false
 }
 for(let i=-8;i<=8;i++)for(const u of [-w,w]){
  if(!dry(x+u,z+d*i/8))return false
 }
 return true
}
function relief(id:IslandId,seed:number,x:number,z:number,w:number,d:number){
 let low=Infinity,high=-Infinity
 for(const dx of [0,-w,w,-w/2,w/2])for(const dz of [0,-d,d,2.6]){
  const u=x+dx,v=z+dz
  if(depthAt(id,u,v))return Infinity
  const h=ground(id,seed,u,v)
  if(h===null)return Infinity
  high=Math.max(high,h)
  low=Math.min(low,h)
 }
 return high-low
}
