export type CampusWeather={
 at:number,code:number,temp:number,humidity:number,cloud:number,wind:number,sunrise?:number,sunset?:number
}
export type CampusTime={now:()=>number,weather:()=>CampusWeather|null}

export function koreanDate(ms:number){
 const d=new Date(ms+9*3600000)
 return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),
  weekday:d.getUTCDay(),hour:d.getUTCHours(),minute:d.getUTCMinutes()}
}

// Use the midpoint of the network trip, excluding the provider's response time.
// A change of the device's wall clock must not move an already synced island.
export function campusClock(elapsed:()=>number,wall:()=>number){
 let base:number|undefined
 return {
  now:()=>base===undefined?wall():Math.round(base+elapsed()),
  sync(serverMs:number,handlingMs:number,sent:number){
   const received=elapsed(),round=received-sent
   if(!Number.isSafeInteger(serverMs)||serverMs<1e12||!Number.isFinite(handlingMs)||handlingMs<0||
    round<0||round>15000||handlingMs>round+100)return false
   base=serverMs+Math.max(0,round-handlingMs)/2-received
   return true
  }
 }
}

export function skyState(weather:CampusWeather|null){
 const code=weather?.code??-1
 const band=(lo:number,hi:number)=>code>=lo&&code<=hi
 const freezing=band(66,67)||band(56,57)
 const snow=band(71,77)||band(85,86)?code===71?.48:1:0
 const rain=freezing?.5:code>=95?1:band(51,55)?.28:band(61,65)||band(80,82)?code===61||code===80?.56:.9:0
 const fog=band(45,48),cloud=(weather?.cloud??0)/100
 const label=code<0?'날씨 대기 중':freezing?'어는 비':snow?'눈':code>=95?'뇌우':rain?
  code>=80?'소나기':code<=55?'이슬비':'비':fog?'안개':code===0?'맑음':code===1?'대체로 맑음':code===2?'구름 많음':'흐림'
 return {label,rain,snow,haze:fog?.88:cloud*.22,cloud}
}
