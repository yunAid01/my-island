// One fixed public location. The weather provider never sees a player identifier.
const place='https://api.open-meteo.com/v1/forecast?latitude=37.3219&longitude=127.1261'
const fields='temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m'
const url=place+'&current='+fields+'&daily=sunrise,sunset&timezone=Asia%2FSeoul&timeformat=unixtime&forecast_days=2'
const within=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
const quarter=900000
function unpack({current:c,daily:d},now){
 if(!c||!within(c.temperature_2m,-70,65)||!within(c.relative_humidity_2m,0,100)||
  !within(c.cloud_cover,0,100)||!within(c.wind_speed_10m,0,450)||!Number.isInteger(c.weather_code)||
  !within(c.weather_code,0,99)||!within(c.time,now/1000-2700,now/1000+300))return null
 const index=d?.time?.findIndex(t=>t*1000<=now&&now<t*1000+86400000)??0
 const sunrise=d?.sunrise?.[index]*1000,sunset=d?.sunset?.[index]*1000
 const sun=within(sunrise,now-86400000,now+86400000)&&within(sunset-sunrise,8*3600000,16*3600000)
 return {at:c.time*1000,temp:c.temperature_2m,humidity:c.relative_humidity_2m,
  code:c.weather_code,cloud:c.cloud_cover,wind:c.wind_speed_10m,...sun?{sunrise,sunset}:{}}
}

export function campusFeed(request=fetch,clock=Date.now){
 let last=null,next=0,pending
 async function refresh(now){
  next=now+60000
  try{
   const r=await request(url,{signal:AbortSignal.timeout(4500),redirect:'error'})
   if(!r.ok)return
   const found=unpack(await r.json(),now)
   if(!found)return
   last=found
   // A short grace period allows the quarter-hour observation to roll over.
   next=Math.max(next,(Math.floor(now/quarter)+1)*quarter+15000)
  }catch{ /* Expire the last good sample below. Time stays available. */ }
 }
 return async()=>{
  const now=clock()
  if(now>=next&&!pending)pending=refresh(now).finally(()=>{pending=undefined})
  if(pending)await pending
  return last&&clock()-last.at<45*60000?last:null
 }
}
