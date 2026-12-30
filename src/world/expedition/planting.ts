import type {IslandId} from '../land/islands.ts'
import {seaGap,type IslandTree,type WoodKind} from '../land/island-trees.ts'
import type {Sprig} from '../land/island-verge.ts'
import {depthAt} from '../land/basins.ts'
import {harbor} from '../harbor/harbor.ts'
import {ground,walkingGround} from '../travel/journey.ts'
import {spanFor} from '../land/scale.ts'
import {coastAt,hasCoast} from './coast.ts'

// Trees and low plants of the land added round the voyage islands. The first
// woods and drifts keep their places and numbers; these only come after them.
const axeStep=2.04
const extra:Record<IslandId,number>={lava:17,sky:12,ice:24,amazon:40,deep:16,desert:18,squirrel:30,moon:16}
const stream=(from:number)=>{let n=from;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
/** Height of a spot on the new land, `shore` terrain units or more from its coast; null anywhere else. */
export function newLand(id:IslandId,seed:number){
 const unit=spanFor(id),port=harbor(id,seed)
 return (x:number,z:number,shore:number,apart=0)=>{
  if(ground(id,seed,x,z)!==null||Math.abs(x-port.x)<7&&z>port.start-8||depthAt(id,x,z))return null
  if(hasCoast(id)){const c=coastAt(id,x/unit,z/unit,seed);if(c.lake||c.inland<shore||c.from<apart)return null}
  else for(let k=0;k<8;k++)if(walkingGround(id,seed,x+shore*unit*Math.cos(k*Math.PI/4),z+shore*unit*Math.sin(k*Math.PI/4))===null)return null
  return walkingGround(id,seed,x,z)
 }
}
// Woods gather in a few loose groves with open country between them.
const wooded=(x:number,z:number,p:number)=>.5+.5*Math.sin(x*.052+p+1.3*Math.sin(z*.031))*Math.cos(z*.047-p*.7)
export function outerGrove(id:IslandId,seed:number,known:readonly IslandTree[],kinds:readonly WoodKind[]){
 const at=newLand(id,seed),rnd=stream(seed*977+40503),reach=20*spanFor(id),out:IslandTree[]=[]
 for(let i=0;i<9000&&out.length<extra[id];i++){
  const kind=kinds[(known.length+out.length)%kinds.length]!,x=(rnd()*2-1)*reach,z=(rnd()*2-1)*reach,pick=rnd()
  if(pick*.8>wooded(x,z,seed*2.4)**1.6)continue
  const shore=kind==='palm'?.45:.8,y=at(x,z,shore,.85)
  if(y===null||known.some(p=>(x-p.x)**2+(z-p.z)**2<8**2)||out.some(p=>(x-p.x)**2+(z-p.z)**2<5.6**2))continue
  // Room for the roots and for whoever comes with an axe.
  if([[-1,0],[1,0],[0,-1],[0,1],[-1,axeStep],[1,axeStep],[0,axeStep]].some(([dx,dz])=>{
   const h=at(x+dx!,z+dz!,.2);return h===null||Math.abs(h-y)>(dz===axeStep?.39:.31)
  }))continue
  if(hasCoast(id)&&kind!=='palm'&&kind!=='willow'&&seaGap(id,seed,x,z)<Infinity)continue
  const width=.78+.24*rnd()
  out.push({x,y,z,kind,angle:rnd()*Math.PI*2,width,height:width*(.93+.16*rnd())})
 }
 return out
}
const seen=new Map<string,Sprig[]>()
/** Drifts of grass, flowers and stones over the new land, thicker under its trees. */
export function outerVerge(id:IslandId,seed:number,trees:readonly IslandTree[]):readonly Sprig[]{
 const key=id+'/'+seed,done=seen.get(key);if(done)return done
 const at=newLand(id,seed),rnd=stream(seed*613+90001),reach=20*spanFor(id),out:Sprig[]=[]
 const mine=trees.filter(p=>ground(id,seed,p.x,p.z)===null)
 function drift(x:number,z:number,count:number,wide:number){
  const lean=rnd()*6.283,tall=rnd()
  for(let i=0;i<count;i++){
   const a=lean+i*2.4,r=wide*Math.sqrt((i+.3)/count)*(.8+.4*rnd()),u=x+r*Math.cos(a),v=z+r*Math.sin(a)
   if(at(u,v,.35)===null||trees.some(t=>(u-t.x)**2+(v-t.z)**2<.8))continue
   const kind=i===0?tall<.55?1:3:i===count-1&&tall<.6?4:i%4===2?2:0
   out.push({x:u,z:v,kind,size:(1.12-.26*r/wide)*(.85+.35*rnd()),turn:rnd()*Math.PI*2})
  }
 }
 for(const t of mine)drift(t.x+3*(rnd()-.5),t.z+3*(rnd()-.5),5+Math.floor(rnd()*4),2.1)
 for(let i=0;i<4200&&out.length<900;i++){
  const x=(rnd()*2-1)*reach,z=(rnd()*2-1)*reach,pick=rnd()
  if(pick>.25+.75*wooded(x,z,seed*2.4)||at(x,z,.35)===null)continue
  drift(x,z,4+Math.floor(rnd()*6),1.9)
 }
 if(seen.size>3)seen.delete(seen.keys().next().value!)
 seen.set(key,out);return out
}
