import {additionalInsects,activeInsect,type BugContext,type BugKind} from './insect-species.ts'
import {haunts} from './insect-haunts.ts'
import {insectCount,legacyInsectCount} from './insect-count.js'
import {walkingGround} from '../travel/journey.ts'
import {drySoil} from '../plaza/placement.ts'
import {dragonflyFlower} from '../plaza/placement.ts'
import type {Settlement} from '../land/settlement.ts'

// Fixed display order doubles as the wire id for a net catch.
const legacy=[
 {name:'귤빛호랑나비',place:'서쪽 오솔길',x:-41.3,z:-3.41,color:0xff9e24,note:'검은 날개 끝에 귤빛 창문이 있어요. 꽃에 앉아도 날개를 천천히 접었다 펴요.'},
 {name:'줄무늬꿀벌',place:'동쪽 들꽃밭',x:8.14,z:7.98,color:0xffbc32,note:'배의 금빛 줄무늬를 따라가 보세요. 꽃가루를 묻히고 다음 꽃을 찾아가요.'},
 {name:'물빛잠자리',place:'남쪽 들판 어귀',x:dragonflyFlower.x,z:dragonflyFlower.z,color:0x36c8c2,note:'두 쌍의 긴 날개를 펼쳐요. 물가에 멈춰 있다가 번개처럼 방향을 바꿔요.'},
 {name:'별점무당벌레',place:'남서쪽 풀숲',x:-21.17,z:28.02,color:0xe54949,note:'빨간 겉날개 아래 얇은 속날개를 숨기고 다녀요. 별처럼 찍힌 무늬가 보여요.'},
 {name:'은하제비나비',place:'북쪽 숲길',x:-23.77,z:-39.68,color:0x579eff,note:'파란 뒷날개 아래 길쭉한 꼬리가 달려 있어요. 하늘을 닮은 색이 햇살에 반짝여요.'},
 {name:'초롱반딧불이',place:'동남쪽 풀밭',x:27.42,z:47.17,color:0xc3f24a,note:'배 끝의 작은 불빛을 반짝이며 친구에게 신호를 보내요.'}
] as const
export const insects=[...legacy,...additionalInsects]
export const readyAfter=180000
type Point={x:number,z:number}
const baseKinds:readonly BugKind[]=['butterfly','bee','dragonfly','ladybug','butterfly','firefly']
export const legacyBugs=legacyInsectCount
export function bugKind(i:number){return additionalInsects[i-legacyInsectCount]?.kind??baseKinds[i]??'butterfly'}
export const bugSpec=(i:number)=>additionalInsects[i-legacyInsectCount]
export function bugAvailable(i:number,ctx:BugContext){
 return i<legacyInsectCount?ctx.region==='home':!!bugSpec(i)&&activeInsect(bugSpec(i)!,ctx)
}
const anchors=new Map<string,Point|null>()
export function bugAnchor(i:number,ctx?:BugContext):Point|null{
 const spec=insects[i]
 if(!spec)return null
 if(i<legacyInsectCount)return !ctx||ctx.region==='home'?spec:null
 const extra=bugSpec(i)!
 if(!ctx||ctx.region!==extra.region)return null
 if(ctx.region==='home')return spec
 const key=[i,ctx.seed].join('/')
 if(anchors.has(key))return anchors.get(key)!
 // A small deterministic search around each habitat; no random spawn stream
 // changes. Both the flight footprint and net-user stance must be walkable.
 let found:Point|null=null
 for(let ring=0;ring<=14&&!found;ring++){
  for(let j=0;j<(ring?8:1);j++){
   const a=j*Math.PI/4+i*.27,p={x:spec.x+ring*1.8*Math.cos(a),z:spec.z+ring*1.8*Math.sin(a)}
   if(drySoil(ctx.region,ctx.seed,p.x,p.z,.46)&&walkingGround(ctx.region,ctx.seed,p.x,p.z+1.6)!==null){found=p;break}
  }
 }
 if(anchors.size>=256)anchors.clear()
 anchors.set(key,found)
 return found
}
function flight(i:number,a:Point,phase:number,time:number,ctx?:BugContext,raised=i>=legacyInsectCount){
 const kind=bugKind(i),t=time*(kind==='dragonfly'?1.7:kind==='beetle'?.6:1.13)+phase
 const x=a.x+.44*Math.cos(t),z=a.z+.24*Math.sin(t*2)
 const floor=ctx&&raised?(walkingGround(ctx.region,ctx.seed,x,z)??0):0
 const crawl=i>=legacyInsectCount&&(kind==='beetle'||kind==='grasshopper')
 const y=crawl?floor+.16+(kind==='grasshopper'?.22*Math.max(0,Math.sin(t*2)):0):floor+1.12+.18*Math.sin(t*2.63)
 return {i,x,z,y,yaw:Math.atan2(-.44*Math.sin(t),.48*Math.cos(2*t))}
}
export function bugAt(i:number,time:number,ctx?:BugContext){
 return flight(i,bugAnchor(i,ctx)??insects[i]!,2.42*i,time,ctx)
}
// Haunts follow the shared clock too, so friends see each one in the same place.
export function hauntAt(k:number,time:number,ctx:BugContext){
 const [i,x,z]=haunts[k]!
 return {...flight(i,{x,z},2.42*i+1.7*(k+1),time,ctx,true),haunt:k}
}
const cooldown=(i:number)=>readyAfter*(bugSpec(i)?.rarity==='rare'?3:bugSpec(i)?.rarity==='uncommon'?2:1)
export function bugAway(home:Settlement,i:number,now:number){
 const left=(home.insects?.ready[i]??0)-now
 return left>0&&left<=cooldown(i)
}
// The save keeps one return time per kind, for its first spot. A haunt only rests
// for this visit, so catching there leaves the rest of its kind in place.
const resting=new Map<number,number>()
export function hauntOut(k:number,now:number,ctx:BugContext){
 const i=haunts[k]![0],left=(resting.get(k)??0)-now
 return ctx.region==='home'&&bugAvailable(i,ctx)&&!(left>0&&left<=cooldown(i))
}
export function nearBug(home:Settlement,p:Point,time:number,now:number,ctx?:BugContext,reach=2.36){
 let found:(ReturnType<typeof bugAt>&{haunt?:number})|undefined,best=Number.isFinite(reach)?Math.max(2.36,Math.min(2.9,reach)):2.36
 for(let i=0;i<insects.length;i++){
  // Legacy isolated tests and callers without a climate context retain the
  // original six specimens. The game supplies the actual world context.
  if(ctx?!bugAvailable(i,ctx):i>=legacyInsectCount)continue
  const spot=bugAnchor(i,ctx)
  if(!spot||Math.abs(spot.x-p.x)>3||Math.abs(spot.z-p.z)>3||bugAway(home,i,now))continue
  const bug=bugAt(i,time,ctx),distance=Math.hypot(bug.x-p.x,bug.z-p.z)
  if(distance<best){best=distance;found=bug}
 }
 if(ctx?.region==='home')for(let k=0;k<haunts.length;k++){
  const [,x,z]=haunts[k]!
  if(Math.abs(x-p.x)>3||Math.abs(z-p.z)>3||!hauntOut(k,now,ctx))continue
  const bug=hauntAt(k,time,ctx),distance=Math.hypot(bug.x-p.x,bug.z-p.z)
  if(distance<best){best=distance;found=bug}
 }
 return found
}
export function catchBug(home:Settlement,i:number,p:Point,time:number,now:number,ctx?:BugContext,reach=2.36){
 const ready=now+cooldown(i),bug=nearBug(home,p,time,now,ctx,reach)
 if(!Number.isInteger(i)||!insects[i]||!Number.isSafeInteger(ready)||now<0||
    !Number.isSafeInteger((home.insects?.total[i]??0)+1)||bug?.i!==i)return false
 const zeros=()=>Array.from({length:insectCount},()=>0)
 const bag=home.insects??={total:zeros(),counts:zeros(),donated:[],ready:zeros()}
 for(const list of [bag.total,bag.counts,bag.ready])while(list.length<insectCount)list.push(0)
 if(bug.haunt===undefined)bag.ready[i]=ready;else resting.set(bug.haunt,ready)
 bag.total[i]!++;bag.counts[i]!++
 return true
}
export function donateBug(home:Settlement,i:number){
 const bag=home.insects
 if(!Number.isInteger(i)||!bag?.counts[i]||bag.donated.includes(i))return false
 bag.counts[i]!--
 bag.donated.push(i)
 return true
}
