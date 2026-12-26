import {dragonflyFlower} from './placement.ts'
import type {Settlement} from './settlement.ts'

// Fixed display order doubles as the wire id for a net catch.
export const insects=[
 {name:'귤빛호랑나비',place:'서쪽 오솔길',x:-41.3,z:-3.41,color:0xff9e24,note:'검은 날개 끝에 귤빛 창문이 있어요. 꽃에 앉아도 날개를 천천히 접었다 펴요.'},
 {name:'줄무늬꿀벌',place:'동쪽 들꽃밭',x:8.14,z:7.98,color:0xffbc32,note:'배의 금빛 줄무늬를 따라가 보세요. 꽃가루를 묻히고 다음 꽃을 찾아가요.'},
 {name:'물빛잠자리',place:'남쪽 들판 어귀',x:dragonflyFlower.x,z:dragonflyFlower.z,color:0x36c8c2,note:'두 쌍의 긴 날개를 펼쳐요. 물가에 멈춰 있다가 번개처럼 방향을 바꿔요.'},
 {name:'별점무당벌레',place:'남서쪽 풀숲',x:-21.17,z:28.02,color:0xe54949,note:'빨간 겉날개 아래 얇은 속날개를 숨기고 다녀요. 별처럼 찍힌 무늬가 보여요.'},
 {name:'은하제비나비',place:'북쪽 숲길',x:-23.77,z:-39.68,color:0x579eff,note:'파란 뒷날개 아래 길쭉한 꼬리가 달려 있어요. 하늘을 닮은 색이 햇살에 반짝여요.'},
 {name:'초롱반딧불이',place:'동남쪽 풀밭',x:27.42,z:47.17,color:0xc3f24a,note:'배 끝의 작은 불빛을 반짝이며 친구에게 신호를 보내요.'}
] as const
export const readyAfter=180000
type Point={x:number,z:number}
export function bugAt(i:number,time:number){
 const a=insects[i]!,t=time*(i===2?1.7:1.13)+2.42*i
 return {i,x:a.x+.44*Math.cos(t),z:a.z+.24*Math.sin(t*2),y:1.12+.18*Math.sin(t*2.63),yaw:Math.atan2(-.44*Math.sin(t),.48*Math.cos(2*t))}
}
export function bugAway(home:Settlement,i:number,now:number){
 const left=(home.insects?.ready[i]??0)-now
 return left>0&&left<=readyAfter
}
export function nearBug(home:Settlement,p:Point,time:number,now:number){
 for(let i=0;i<insects.length;i++){
  const spot=insects[i]!
  if(Math.abs(spot.x-p.x)>3||Math.abs(spot.z-p.z)>3||bugAway(home,i,now))continue
  const bug=bugAt(i,time)
  if(Math.hypot(bug.x-p.x,bug.z-p.z)<2.36)return bug
 }
}
export function catchBug(home:Settlement,i:number,p:Point,time:number,now:number){
 if(!Number.isInteger(i)||!insects[i]||!Number.isSafeInteger(now+readyAfter)||now<0||
    !Number.isSafeInteger((home.insects?.total[i]??0)+1)||nearBug(home,p,time,now)?.i!==i)return false
 const zeros=()=>insects.map(()=>0)
 const bag=home.insects??={total:zeros(),counts:zeros(),donated:[],ready:zeros()}
 bag.ready[i]=now+readyAfter
 bag.total[i]!++
 bag.counts[i]!++
 return true
}
export function donateBug(home:Settlement,i:number){
 const bag=home.insects
 if(!Number.isInteger(i)||!bag?.counts[i]||bag.donated.includes(i))return false
 bag.counts[i]!--
 bag.donated.push(i)
 return true
}
