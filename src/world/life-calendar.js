// A shared Korean island day (05:00), independent of the render loop.
// Wishes are non-monetary keepsakes; no real prizes, no wallet or billing.
const DAY=86400000, HOUR=3600000
export function islandCalendar(now){
 if(!Number.isSafeInteger(now)||now<0||now>8640000000000000-4*HOUR)return undefined
 const day=Math.floor((now+4*HOUR)/DAY)
 const date=new Date(day*DAY),month=date.getUTCMonth()+1
 const hour=((now/HOUR+9)%24+24)%24
 const season=month>=3&&month<=5?'봄':month>=6&&month<=8?'여름':month>=9&&month<=11?'가을':'겨울'
 // Every third island night; shared by all players, no changing schedule on reconnect.
 const meteor=day%3===0,night=hour>=19||hour<5
 let next=day
 while(next%3!==0)next++
 return {day,year:date.getUTCFullYear(),month,date:date.getUTCDate(),hour,season,meteor,night,next}
}
export function validStarlight(value){
 return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.getPrototypeOf(value)===Object.prototype&&
  Object.keys(value).length===3&&Object.hasOwn(value,'lastWish')&&Object.hasOwn(value,'pending')&&Object.hasOwn(value,'shards')&&
  Number.isSafeInteger(value.lastWish)&&value.lastWish>=0&&value.lastWish<=100000000&&typeof value.pending==='boolean'&&
  Number.isSafeInteger(value.shards)&&value.shards>=0&&value.shards<=100000000
}
export function wishStatus(saved,now){
 const cal=islandCalendar(now)
 if(!cal)return 'unavailable'
 if(saved&&!validStarlight(saved))return 'unavailable'
 if(saved&&cal.day<saved.lastWish)return 'unavailable'
 if(saved?.pending)return cal.day>saved.lastWish?'claim':'waiting'
 if(saved?.lastWish===cal.day)return 'done'
 return cal.meteor&&cal.night?'wish':'wait'
}
export function starlightAction(home,now){
 const status=wishStatus(home.starlight,now),cal=islandCalendar(now)
 if(status==='wish'){
  home.starlight={lastWish:cal.day,pending:true,shards:home.starlight?.shards??0}
  return 'wish'
 }
 if(status==='claim'&&home.starlight.shards<100000000){
  home.starlight={...home.starlight,pending:false,shards:home.starlight.shards+1}
  return 'claim'
 }
 return false
}
export function calendarDate(day){
 const d=new Date(day*DAY)
 return (d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일'
}