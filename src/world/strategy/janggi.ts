import {move,from,to,type Position,type Rules,type Side,type Undo} from './types.ts'

export const jol=1,sang=2,sa=3,ma=4,po=5,cha=6,gung=7
export const janggiNames=['','졸','상','사','마','포','차','궁'] as const
export const janggiName=(v:number)=>v===-jol?'병':janggiNames[Math.abs(v)]!
// The four openings, read from its owner's left.
export const sets=['마상마상','상마상마','마상상마','상마마상'] as const
// Tournament points; 한 gets 1.5 more because 초 moves first.
const points=[0,2,3,3,5,7,13,0],value=points.map(n=>n*100)
export const handicap=1.5
const straight=[[1,0],[-1,0],[0,1],[0,-1]] as const,slant=[[1,1],[1,-1],[-1,1],[-1,-1]] as const
const at=(r:number,c:number)=>r>=0&&r<10&&c>=0&&c<9?r*9+c:-1
const palace=(i:number)=>{const r=Math.floor(i/9),c=i%9;return c>2&&c<6&&(r<3||r>6)}
// Diagonal lines are drawn only between a palace's centre and its corners.
const crossed=(i:number)=>{const r=Math.floor(i/9),c=i%9;return palace(i)&&(c===4)===(r===1||r===8)&&r!==4}
const around:number[][]=[],crosses:number[][][]=[],lines:number[][][]=[]
for(let i=0;i<90;i++){
 const r=Math.floor(i/9),c=i%9,near:number[]=[],cross:number[][]=[]
 if(palace(i)){
  for(const [x,y] of straight){const j=at(r+y,c+x);if(j>=0&&palace(j)&&Math.abs(Math.floor(j/9)-r)<2)near.push(j)}
  if(crossed(i))for(const [x,y] of slant){
   const ray:number[]=[]
   for(let n=1;n<3;n++){const j=at(r+y*n,c+x*n);if(j<0||!palace(j)||!crossed(j))break;ray.push(j)}
   if(ray.length){near.push(ray[0]!);cross.push(ray)}
  }
 }
 around.push(near);crosses.push(cross)
 lines.push(straight.map(([x,y])=>{const ray:number[]=[];for(let n=1;;n++){const j=at(r+y*n,c+x*n);if(j<0)break;ray.push(j)}return ray}))
}
// Horse: one straight, one slant. Elephant: one straight, two slants. Both are
// stopped by whatever stands on the way.
const hops=(long:boolean)=>Array.from({length:90},(_,i)=>{
 const r=Math.floor(i/9),c=i%9,out:{to:number,way:number[]}[]=[]
 for(const [x,y] of straight)for(const side of [-1,1]){
  const dx=x||side,dy=y||side,a=at(r+y,c+x),b=at(r+y+dy,c+x+dx),d=at(r+y+dy*2,c+x+dx*2)
  if(long?d>=0:b>=0)out.push(long?{to:d,way:[a,b]}:{to:b,way:[a]})
 }
 return out
})
const horse=hops(false),elephant=hops(true)

function each(b:Int8Array,i:number,s:Side,put:(j:number)=>void){
 const v=b[i]!*s
 if(v===gung||v===sa)around[i]!.forEach(put)
 else if(v===ma||v===sang){for(const h of (v===ma?horse:elephant)[i]!)if(h.way.every(k=>!b[k]))put(h.to)}
 else if(v===jol){
  const r=Math.floor(i/9),c=i%9
  for(const [x,y] of [[0,-s],[-1,0],[1,0]] as const){const j=at(r+y,c+x);if(j>=0)put(j)}
  for(const ray of crosses[i]!){const j=ray[0]!;if(Math.floor(j/9)===r-s)put(j)}
 }else if(v===cha){
  for(const rays of [lines[i]!,crosses[i]!])for(const ray of rays)for(const j of ray){put(j);if(b[j])break}
 }else for(const rays of [lines[i]!,crosses[i]!])for(const ray of rays){
  // A cannon needs exactly one piece to jump, and wants nothing to do with
  // another cannon: neither over it nor onto it.
  let over=false
  for(const j of ray){
   const w=Math.abs(b[j]!)
   if(!over){if(w===po)break;if(w)over=true}
   else{if(w!==po)put(j);if(w)break}
  }
 }
}
function steps(p:Position,only?:'takes'){
 const {board:b,turn:s}=p,out:number[]=[]
 for(let i=0;i<90;i++)if(b[i]!*s>0)each(b,i,s,j=>{if(b[j]!*s>0||only&&!b[j])return;out.push(move(i,j))})
 // Sitting a turn out is always allowed, unless the king is in danger.
 if(!only){const k=b.indexOf(gung*s);out.push(move(k,k))}
 return out
}
// The two kings look at each other down an open file.
export function facing(b:Int8Array){
 const k=b.indexOf(-gung),j=b.indexOf(gung)
 if(k<0||j<0||k%9!==j%9)return false
 for(let i=k+9;i<j;i+=9)if(b[i])return false
 return true
}
function danger(p:Position,side:Side){
 const b=p.board,k=b.indexOf(gung*side),by=-side as Side
 if(k<0)return true
 // Look out from the king along the lines first; only leapers need a search.
 for(const rays of [lines[k]!,crosses[k]!])for(const ray of rays){
  let met=0
  for(const j of ray){const v=b[j]!;if(!v)continue;if(!met){if(v===cha*by)return true;if(Math.abs(v)===po)break;met=1}else{if(v===po*by)return true;break}}
 }
 for(let i=0;i<90;i++){
  const v=b[i]!*by
  if(v!==ma&&v!==sang&&v!==jol)continue
  let hit=false;each(b,i,by,j=>{if(j===k)hit=true});if(hit)return true
 }
 return false
}
function make(p:Position,m:number):Undo{
 const b=p.board,i=from(m),j=to(m),u:Undo={took:i===j?0:b[j]!,castle:0,ep:-1,quiet:p.quiet,faced:p.faced}
 if(i!==j){b[j]=b[i]!;b[i]=0}
 // Consecutive passes; two in a row end the game on points.
 p.quiet=i===j?p.quiet+1:0
 p.turn=-p.turn as Side
 return u
}
function undo(p:Position,m:number,u:Undo){
 const b=p.board,i=from(m),j=to(m)
 if(i!==j){b[i]=b[j]!;b[j]=u.took}
 p.quiet=u.quiet;p.faced=u.faced;p.turn=-p.turn as Side
}
export function score(b:Int8Array,side:Side){
 let n=side<0?handicap:0
 for(const v of b)if(v*side>0)n+=points[v*side]!
 return n
}
function worth(p:Position){
 const b=p.board;let sum=-handicap*100
 for(let i=0;i<90;i++){
  const x=b[i]!;if(!x)continue
  const s=x>0?1:-1,v=x*s,r=s>0?9-Math.floor(i/9):Math.floor(i/9),c=i%9,mid=4-Math.abs(c-4)
  let n=value[v]!
  if(v===jol)n+=(r>3?Math.min(r-3,4)*9:0)+mid*4-(r===9?50:0)
  else if(v===ma)n+=mid*8+(r>1?14:0)+Math.min(r,6)*3
  else if(v===sang)n+=mid*4+(r>1?12:0)
  else if(v===cha)n+=(r?16:0)+mid*3+(r>4?12:0)
  else if(v===po)n+=mid*7+(r===2&&c===4?22:0)+(r===1?8:0)
  else if(v===sa)n+=c===4?14:r<2?4:0
  else n+=r===0?18:r===1?6:-12
  sum+=n*s
 }
 return sum*p.turn
}
export const janggi:Rules={kind:'janggi',width:9,height:10,value,steps,make,undo,danger,worth,
 start(chosen){
  const board=new Int8Array(90)
  for(const s of [1,-1] as const){
   const put=(row:number,own:number,v:number)=>{board[(s>0?9-row:row)*9+(s>0?own:8-own)]=v*s}
   ;[...sets[chosen[s>0?0:1]??0]??sets[0]].forEach((name,k)=>put(0,[1,2,6,7][k]!,name==='마'?ma:sang))
   for(const own of [0,8])put(0,own,cha)
   for(const own of [3,5])put(0,own,sa)
   put(1,4,gung);put(2,1,po);put(2,7,po)
   for(let own=0;own<9;own+=2)put(3,own,jol)
  }
  return {board,turn:1,castle:0,ep:-1,quiet:0,faced:false}
 }
}
