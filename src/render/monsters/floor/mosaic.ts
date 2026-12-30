import {mineralGrain} from '../duel-grain.ts'
import {laneInlays} from '../duel-inlay.ts'
import {type Island,cos,tau,themes,polar} from './stone.ts'
import {stonework,crest} from './crest.ts'

export function mosaic(id:Island){
 const [stone,ink,tile,cloth,metal,accent,pale]=themes[id]
 const g=stonework()
 const n=128
 for(let i=0;i<n;i++){
  const a=tau*i/n,b=tau*(i+1)/n
  g.tri(stone,[0,-.009,0],polar(a,20.4,-.009),polar(b,20.4,-.009),.8)
  // Lay a small, chamfered medallion flush with the pavers. The edge is
  // deliberately quieter than the moving attack indicators above it.
  g.tri(cloth,[0,.004,0],polar(a,3.581,.004),polar(b,3.581,.004),.86)
  g.band(metal,a,b,3.581,3.667,.003,.81)
  g.band(ink,a,b,3.667,3.784,.003)
  g.band(stone,a,b,3.784,4.696,.002,.92+.096*cos((i>>2)*3.67))
  g.band(metal,a,b,4.696,4.71,.001,.86)
  g.band(stone,a,b,4.71,4.87,0,1.26)
  g.band(ink,a,b,4.87,5.37,0,1.29)
  g.band(metal,a,b,5.37,5.47,0,.691)
  g.band(ink,a,b,16.82,17.04,0)
  g.band(metal,a,b,17.04,17.17,0)
  g.band(stone,a,b,17.17,19.34,0)
  g.band(metal,a,b,19.34,19.52,0)
  g.band(ink,a,b,19.52,20.25,0)
  if(i%4===0)g.band(metal,a+.006,b-.006,4.994,5.211,.012,.762)
  if(i%2===0)g.band(tile,a+.003,b+tau/n-.003,3.818,3.91,.011,.83)
  if(i%4===1)g.band(ink,a+.005,a+.018,3.935,4.662,.012,.83)
  if(i%2===0)g.band(i%4?cloth:stone,a+.003,b+tau/n-.003,19.57,20.24,.009)
 }
 // Stagger the long joints so that the central fighting area stays easy to read.
 for(let j=0;j<6;j++){
  const r=5.47+j*1.892,n=24+j*5
  for(let i=0;i<n;i++){
   const a=tau*(i+(j%2)*.5)/n,b=a+tau/n
   for(let k=0;k<5;k++){
    const start=a+(b-a)*k/5
    const from=start+(k===0?.019/r:0),to=start+(b-a)/5-(k===4?.019/r:0)
    const gain=.946+.052*cos(1.67*i+4*j)-.045*j*.52
    g.band(tile,from,to,r+.026,r+1.859,0,gain)
    g.band(tile,from,to,r+.014,r+.052,.002,gain*1.12)
    g.band(tile,from,to,r+1.85,r+1.874,.002,gain*.748)
   }
  }
 }
 for(let i=0;i<48;i++){
  const a=tau*i/48
  const kite=(c:number,r:number,h:number,w:number,y:number)=>{
   g.quad(c,polar(a,r-h,y),polar(a-w,r,y),polar(a,r+h,y),polar(a+w,r,y))
  }
  kite(i%3?metal:pale,18.26,.89,.048,.012)
  kite(i%3?cloth:accent,18.26,.526,.027,.023)
  if(i%6===0){
   kite(stone,6.69,1.21,.111,.012)
   kite(metal,6.47,.77,.081,.024)
   kite(ink,6.244,.486,.043,.036)
  }
 }
 crest(g,id,(x,y,k)=>[x*3.17,.004+k*.011,-y*3.17])
 laneInlays(g,id,themes[id])
 const floor=g.mesh('duel-floor')
 floor.material.map=mineralGrain(floor.geometry,id)
 return floor
}
