// Finds open ground for the friends who meet all over 꾸익섬, and the ways between
// those places, and writes both down so that no player's machine has to search.
//   node --experimental-strip-types tools/resident-ways.mjs   after a change of the map
// tests/unit/world/residents/roam.test.mjs fails when the book no longer fits the map.
import {writeFile} from 'node:fs/promises'
import {setWestStationLayout} from '../src/world/city/city.ts'
import {selectHillHamlet} from '../src/world/residents/club/hill-hamlet.ts'
import {hillClubStops} from '../src/world/residents/club/hill-days.ts'
import {ground} from '../src/world/travel/journey.ts'
import {wanderPass} from '../src/world/residents/life/resident-ground.ts'
import {residentCanRest,residentRailPass} from '../src/world/residents/life/resident-rail.ts'
import {lanes,walkAt} from '../src/world/residents/life/neighbor-walk.ts'
import {bottaCenter,bottaHomes} from '../src/world/residents/botta/botta-village.ts'
import {courseBy,courseCount} from '../src/world/island-bus/lines/course.ts'
import {doorAt,ringAt,ringTurns,rounds,soaks} from '../src/world/residents/roam/places.ts'
setWestStationLayout(true);selectHillHamlet(4)
const file='src/world/residents/roam/ways-book.ts',tenth=v=>Math.round(v*10)/10
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// The whole island once, four looks a metre, and how far each spot is from the nearest obstacle.
const west=-100,north=-201,cell=.25,W=880,H=1290,far=Float32Array.from({length:W*H},(_,k)=>{const x=west+k%W*cell,z=north+(k/W|0)*cell;return wanderPass(x,z)&&residentRailPass(x,z)?99:0})
// Nobody jumps off a cliff: ground that falls away within a step is no way either.
const high=Float32Array.from(far,(v,k)=>v?ground('home',0,west+k%W*cell,north+(k/W|0)*cell)??NaN:NaN)
for(let k=0;k<W*H-W;k++)for(const d of [1,W])if(Math.abs(high[k+d]-high[k])>.45)far[k]=far[k+d]=0
for(const [from,to,by] of [[0,W*H,1],[W*H-1,-1,-1]])for(let k=from;k!==to;k+=by)for(const [d,l] of [[1,1],[W,1],[W-1,Math.SQRT2],[W+1,Math.SQRT2]]){const q=far[k-by*d];if(q!==undefined&&q+l*cell<far[k])far[k]=q+l*cell}
const cellAt=(x,z)=>Math.round((z-north)/cell)*W+Math.round((x-west)/cell),room=(x,z)=>far[cellAt(x,z)]??0
const free=(x,z)=>room(x,z)>0&&wanderPass(x,z)&&residentRailPass(x,z),wide=c=>(x,z)=>room(x,z)>=c
/** The least room beside a straight line. */
const least=(a,b)=>{const n=Math.max(1,Math.ceil(gap(a,b)/.12));let m=99;for(let i=0;i<=n;i++)m=Math.min(m,room(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n));return m}
const dear=d=>d>=1.7?1:d>=1.1?1.25:d>=.6?2.5:d>=.5?5:Infinity
/** Every way out of one place, as far as anybody would walk without passing another. */
function spread(from,reach){
 const cost=new Float32Array(W*H).fill(Infinity),back=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H),line=Array.from({length:Math.ceil(reach*5)},()=>[]),start=cellAt(from.x,from.z)
 cost[start]=0;line[0].push(start)
 for(const row of line)for(let i=0;i<row.length;i++){
  const k=row[i];if(done[k])continue;done[k]=1
  for(const [d,l] of [[1,1],[-1,1],[W,1],[-W,1],[W+1,Math.SQRT2],[W-1,Math.SQRT2],[1-W,Math.SQRT2],[-1-W,Math.SQRT2]]){
   const q=k+d,c=cost[k]+l*cell*dear(far[q]??0);if(c<cost[q]&&c<reach-1){cost[q]=c;back[q]=k;line[Math.floor(c*5)].push(q)}
  }
 }
 return to=>{let k=cellAt(to.x,to.z);if(!done[k])return;const out=[];for(;k>=0;k=back[k])out.push({x:west+k%W*cell,z:north+(k/W|0)*cell});return out.reverse()}
}
const pulled=steps=>{
 const out=[steps[0]];let from=0
 while(from<steps.length-1){
  let hop=steps.length-1-from,floor=99
  const lowest=n=>{let m=99;for(let i=from;i<=from+n;i++)m=Math.min(m,room(steps[i].x,steps[i].z));return m}
  while(hop>1&&(floor=Math.min(1.55,lowest(hop)),least(steps[from],steps[from+hop])<floor))hop=Math.max(1,Math.floor(hop*.85))
  from+=hop;out.push(steps[from])
 }
 return out
}
const road=[];for(let k=0;k<courseCount;k++){const {at}=courseBy(k);for(let i=0;i<at.length;i+=6)road.push({x:at[i],z:at[i+2]})}
const offRoad=(p,d)=>road.every(q=>gap(p,q)>d)
const open=(x,z)=>[0,.8,1.6,2.1].every(r=>Array.from({length:12},(_,i)=>i*Math.PI/6).every(a=>{const u=x+r*Math.sin(a),v=z+r*Math.cos(a);return free(u,v)&&residentCanRest(u,v)}))
const nodes={},rings={}
for(const r of rounds){
 let best
 for(let d=0;d<=14&&!best;d+=.5)for(let k=0;k<Math.max(1,d*8)&&!best;k++){
  const a=k/Math.max(1,d*8)*2*Math.PI,c={x:tenth(r.x+d*Math.sin(a)),z:tenth(r.z+d*Math.cos(a))}
  if(!open(c.x,c.z)||!offRoad(c,5))continue
  for(let turn=0;turn<24&&!best;turn++){
   const at=turn%2?-Math.ceil(turn/2):turn/2,face=Math.atan2(-c.x,(c.z<-62?-105:10)-c.z)+at*Math.PI/12,door={x:tenth(c.x+doorAt*Math.sin(face)),z:tenth(c.z+doorAt*Math.cos(face))}
   if(wide(.7)(door.x,door.z)&&ringTurns.every(t=>least(door,{x:c.x+ringAt*Math.sin(face+t),z:c.z+ringAt*Math.cos(face+t)})>.3))best={x:c.x,z:c.z,face:Math.round(face*1000)/1000,door}
  }
 }
 if(!best)throw Error('No open ground near '+r.id)
 rings[r.id]=[best.x,best.z,best.face];nodes[r.id]=best.door
 console.log(r.id,'moved',gap(best,r).toFixed(1))
}
for(const [id,s] of Object.entries(soaks))nodes[id]=s.door
lanes.forEach((l,i)=>{const {x,z}=walkAt(l,0);nodes['porch'+i]={x,z}})
nodes.stalls={x:tenth(bottaCenter.x),z:tenth(bottaHomes[0].counter+4.9)}
for(const [id,stops] of Object.entries(hillClubStops)){const {x,z}=stops.at(-1);nodes['run-'+id]={x,z}}
// Corners of the island nobody stops at, but everybody passes.
Object.assign(nodes,{plaza:{x:5,z:5},main:{x:2.6,z:46},gate:{x:2.4,z:74},slope:{x:-44,z:-52},brow:{x:-26,z:-74},steps:{x:22.4,z:-50},crown:{x:22.4,z:-74},park0:{x:19,z:-109},sea:{x:16,z:-141},pier:{x:14,z:-163.5},cape:{x:-3,z:-163.5},bathgate:{x:-19.5,z:-178.5},west:{x:-34,z:-38},east:{x:46,z:-38}})
for(const [id,p] of Object.entries(nodes))if(!free(p.x,p.z)){
 let q
 for(let d=.5;d<6&&!q;d+=.5)for(let k=0;k<16&&!q;k++){const c={x:tenth(p.x+d*Math.sin(k*Math.PI/8)),z:tenth(p.z+d*Math.cos(k*Math.PI/8))};if(wide(.7)(c.x,c.z))q=c}
 if(!q)throw Error(id+' stands on blocked ground');console.log(id,'moved to',q);nodes[id]=q
}
const ids=Object.keys(nodes),length=p=>p.slice(1).reduce((n,q,i)=>n+gap(p[i],q),0),ways=[]
const links=new Map(ids.map(id=>[id,new Map()]))
const between=(a,b)=>{const best=new Map([[a,0]]),left=new Set(ids);while(left.size){let n;for(const id of left)if(best.has(id)&&(n===undefined||best.get(id)<best.get(n)))n=id;if(n===undefined)return Infinity;if(n===b)return best.get(n);left.delete(n);for(const [m,l] of links.get(n))if(best.get(n)+l<(best.get(m)??Infinity))best.set(m,best.get(n)+l)}return Infinity}
const pairs=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b,gap(nodes[a],nodes[b])])).filter(p=>p[2]<82).sort((a,b)=>a[2]-b[2]),out=new Map()
for(const [a,b,d] of pairs){
 // A new way must be worth it: a good deal shorter than what is there already.
 if(between(a,b)<d*1.18+1)continue
 if(!out.has(a))out.set(a,spread(nodes[a],190))
 const steps=out.get(a)(nodes[b]);if(!steps)continue
 const way=pulled(steps).map((p,i,all)=>i?i<all.length-1?p:nodes[b]:nodes[a]),l=length(way)
 if(l>between(a,b)*.88)continue
 const beside=Math.min(...way.slice(1).map((p,i)=>least(way[i],p)))
 ways.push([a,b,beside>=1.5?2:beside>=.8?1:0,...way.slice(1,-1).flatMap(p=>[p.x,p.z])]);links.get(a).set(b,l);links.get(b).set(a,l)
}
const lost=ids.filter(id=>between('plaza',id)===Infinity);if(lost.length)throw Error('Nobody gets to '+lost)
console.log(ids.length+' places, '+ways.length+' ways',ids.map(id=>id+' '+between('plaza',id).toFixed(0)).join(', '))
const row=v=>JSON.stringify(v)
await writeFile(file,'// Written by tools/resident-ways.mjs. Do not edit by hand.\n/** Middle of the ring and the way it opens. */\nexport const rings:Readonly<Record<string,readonly [number,number,number]>>='+row(rings)+
 '\nexport const nodes:Readonly<Record<string,readonly [number,number]>>='+row(Object.fromEntries(ids.map(id=>[id,[nodes[id].x,nodes[id].z]])))+
 '\n/** From, to, room beside it (2 two abreast, 1 one, 0 none), and the corners between. */\nexport const ways:readonly (readonly [string,string,number,...number[]])[]=[\n'+ways.map(w=>' '+row(w)).join(',\n')+'\n]\n')
