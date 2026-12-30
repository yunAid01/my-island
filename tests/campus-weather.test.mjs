import assert from 'node:assert/strict'
import test from 'node:test'
import {campusFeed} from '../server/campus-weather.js'
import {campusClock,koreanDate,skyState} from '../src/world/sky/campus-time.ts'
import {nightfall} from '../src/world/sky/sunlight.ts'
const now=Date.parse('2026-12-26T23:07:25Z')
const raw={current:{time:now/1000-445,temperature_2m:-3.7,relative_humidity_2m:87,weather_code:71,
 wind_speed_10m:12,cloud_cover:90},daily:{sunrise:[now/1000-1380],sunset:[now/1000+33240]}}
test('weather is requested at the fixed campus, shared across visits and refreshed by quarter hour',async()=>{
 let at=now,n=0
 const feed=campusFeed(async url=>{
  const p=new URL(url)
  assert.equal(p.host,'api.open-meteo.com')
  assert.equal(p.searchParams.get('timezone'),'Asia/Seoul')
  assert.equal(p.searchParams.get('latitude'),'37.3219')
  assert.equal(p.searchParams.get('longitude'),'127.1261')
  n++
  return {ok:true,json:async()=>raw}
 },()=>at)
 const batch=await Promise.all([feed(),feed(),feed()])
 assert.equal(n,1)
 const a=batch[0]
 assert.equal(a.humidity,87);assert.equal(a.temp,-3.7)
 assert.equal(a.sunrise,now-1380000)
 at+=20000
 assert.deepEqual(await feed(),a)
 at+=900000
 await feed();assert.equal(n,2)
})
test('unavailable or invalid weather never invents a temperature and cached conditions expire',async()=>{
 let at=now,error=false
 const feed=campusFeed(async()=>{if(error)throw Error();return {ok:true,json:async()=>raw}},()=>at)
 const first=await feed();error=true;at+=16*60000
 assert.deepEqual(await feed(),first)
 at+=50*60000
 assert.equal(await feed(),null)
 const broken=campusFeed(async()=>({ok:true,json:async()=>({...raw,current:{...raw.current,relative_humidity_2m:null}})}),()=>now)
 assert.equal(await broken(),null)
})
test('a shared timestamp agrees across device clocks, omits server processing and survives device time edits',()=>{
 let mono=450,local=now-135000
 const a=campusClock(()=>mono,()=>local),b=campusClock(()=>mono,()=>now+90000)
 assert.equal(a.now(),local)
 for(const c of [a,b])c.sync(now,400,0)
 assert.equal(a.now(),now+25);assert.equal(a.now(),b.now())
 mono+=800;local+=86000000
 assert.equal(a.now(),now+825)
 a.sync(NaN,0,0);assert.equal(a.now(),now+825)
 assert.deepEqual(koreanDate(Date.parse('2026-12-31T15:00:00Z')),{year:2027,month:1,day:1,weekday:5,hour:0,minute:0})
})
test('rain, freezing rain, fog and snow are distinct and missing data is labelled',()=>{
 const state=code=>skyState({code,cloud:95})
 assert.ok(state(65).rain>state(61).rain&&state(61).rain>0)
 assert.equal(state(75).rain,0);assert.ok(state(75).snow>0)
 assert.equal(state(66).label,'어는 비');assert.equal(state(66).snow,0)
 assert.ok(state(45).haze>state(3).haze)
 assert.equal(skyState(null).rain,0)
 assert.ok(skyState(null).label.includes('날씨'))
})

test('campus twilight follows the reported sunrise and sunset only for the correct Korean day',()=>{
 const sunrise=Date.parse('2026-12-26T22:44Z'),sunset=Date.parse('2026-12-27T08:19Z')
 const day={sunrise,sunset}
 assert.equal(nightfall(sunrise,day).from,'morning')
 assert.equal(nightfall(sunrise,day).mix,0)
 assert.equal(nightfall(sunset,day).from,'sunset')
 assert.equal(nightfall(sunset,day).mix,0)
 assert.deepEqual(nightfall(sunrise+86400000,day),nightfall(sunrise+86400000))
})
