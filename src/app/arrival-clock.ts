import {campusClock,koreanDate,skyState,type CampusWeather} from '../world/sky/campus-time.ts'

const elapsed=()=>performance.now()
const clock=campusClock(elapsed,Date.now)
let sample:CampusWeather|null=null
const weather=()=>sample&&clock.now()-sample.at<45*60000?sample:null
Object.assign(globalThis,{islandClimate:{now:clock.now,weather}})
const id=(key:string)=>document.getElementById(key)!
const card=id('campus'),compact=id('campusMini'),bay=id('bay')
const two=(n:number)=>String(n).padStart(2,'0')
let checked=false,last=''
function draw(){
 const now=clock.now(),w=weather()
 const stamp=[Math.floor(now/60000),w?.at,checked].join('/')
 if(last===stamp)return
 last=stamp
 const d=koreanDate(now),s=skyState(w)
 const pm=d.hour>=12?'오후':'오전',time=(d.hour%12||12)+':'+two(d.minute)
 const dark=w?.sunrise&&w.sunset?now<w.sunrise||now>=w.sunset:d.hour>=19||d.hour<6
 const kind=s.snow?'snow':s.rain?'rain':s.haze>.5?'fog':w&&w.code>=2?'cloud':dark?'moon':'sun'
 card.dataset.sky=w?kind:'unknown'
 bay.dataset.sky=kind
 bay.classList.toggle('atNight',dark)
 id('campusTime').textContent=time
 id('ampm').textContent=pm
 id('campusDate').textContent=d.month+'월 '+d.day+'일'
 id('campusDay').textContent='일월화수목금토'[d.weekday]!
 const outdated=w&&now-w.at>21*60000
 const desc=w?s.label:checked?'날씨 갱신 대기':'날씨 불러오는 중'
 const temp=w?w.temp.toFixed(1)+'°C':'',humidity=w?'습도 '+Math.round(w.humidity)+'%':''
 id('campusSky').textContent=desc
 id('campusTemp').textContent=temp
 id('campusHum').textContent=humidity
 const when=w?koreanDate(w.at):null
 id('campusStamp').textContent=when?(outdated?'최근 ':'')+two(when.hour)+':'+two(when.minute)+' 기준 · ':''
 compact.textContent=two(d.hour)+':'+two(d.minute)+'  '+(outdated?'최근 ':'')+desc+(w?'  '+temp+'  '+humidity:'')
 compact.title='단국대 죽전 · 한국 시각 · '+(w?id('campusStamp').textContent+'Open-Meteo':'날씨 갱신 대기')
}
let active=false,timer=0
async function refresh(){
 if(active||document.hidden)return
 active=true
 clearTimeout(timer)
 const sent=elapsed()
 let fresh=false
 try{
  const r=await fetch('/api/weather',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8500)})
  if(r.ok){
   const {now,elapsed:spent,weather:w}=await r.json()
   if(clock.sync(now,spent,sent)&&w&&[w.temp,w.humidity,w.code,w.at,w.cloud,w.wind].every(Number.isFinite)){
    sample=w;fresh=true
   }
  }
 }catch{ /* No connection: use the device epoch until the next sync. */ }
 checked=true;active=false;last='';draw()
 const quarter=900000
 timer=window.setTimeout(refresh,fresh?Math.min(300000,quarter-clock.now()%quarter+20000):60000)
}
draw()
void refresh()
setInterval(()=>{if(!document.hidden)draw()},1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw();void refresh()}})
window.addEventListener('online',refresh)
