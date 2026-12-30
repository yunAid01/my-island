import {islandCalendar} from './life-calendar.js'
export const attendanceGifts=[
 {day:7,title:'복슬이의 안녕 엽서',note:'일곱 번 만난 너에게 손을 흔들어.'},
 {day:14,title:'별빛 복슬이 배지',note:'함께 보낸 열네 번의 하루.'},
 {day:30,title:'한 달의 복슬이 추억첩',note:'느리게 모은 하루들이 우리 이야기야.'}
]
export function validAttendance(v){
 if(v===null||typeof v!=='object'||Array.isArray(v)||Object.getPrototypeOf(v)!==Object.prototype||
  Object.keys(v).length!==3||!['last','count','claims'].every(k=>Object.hasOwn(v,k)))return false
 if(!Number.isSafeInteger(v.last)||v.last<0||v.last>100000000||!Number.isSafeInteger(v.count)||v.count<1||v.count>v.last+1||
  !Number.isSafeInteger(v.claims)||v.claims<0||v.claims>7)return false
 return attendanceGifts.every((gift,i)=>!(v.claims&(1<<i))||v.count>=gift.day)
}
export function attendanceStatus(saved,now){
 const cal=islandCalendar(now),valid=saved===undefined||validAttendance(saved)
 const count=valid?saved?.count??0:0,claims=valid?saved?.claims??0:0
 return {count,canStamp:valid&&!!cal&&(!saved||cal.day>saved.last),gifts:attendanceGifts.map((g,i)=>({...g,claimed:!!(claims&(1<<i)),ready:count>=g.day&&!(claims&(1<<i))}))}
}
export function stampAttendance(home,now){
 const state=attendanceStatus(home.attendance,now),cal=islandCalendar(now)
 if(!state.canStamp||!cal)return false
 home.attendance={last:cal.day,count:state.count+1,claims:home.attendance?.claims??0}
 return true
}
export function claimAttendance(home,index){
 if(!Number.isInteger(index)||index<0||index>=attendanceGifts.length||!validAttendance(home.attendance))return false
 const state=home.attendance,gift=attendanceGifts[index],mask=1<<index
 if(state.count<gift.day||state.claims&mask)return false
 home.attendance={...state,claims:state.claims|mask}
 return gift
}