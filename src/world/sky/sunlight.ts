// Art-directed hours in Korea. The elapsed animation clock can wrap or pause.
const stops=[
 [0,'night'],[5,'night'],[6,'morning'],[8.5,'day'],[16,'day'],
 [18,'sunset'],[19,'dusk'],[20,'night'],[24,'night']
] as const
export type SunTone=typeof stops[number][1]
type SolarDay={sunrise?:number,sunset?:number}|null
// Warp the palette, keeping sunrise at stop 6 and sunset at stop 18.
function solarHour(ms:number,day?:SolarDay){
 const hour=((ms/3600000+9)%24+24)%24
 if(!day?.sunrise||!day.sunset)return hour
 const start=Math.floor((ms+32400000)/86400000)*86400000-32400000
 const rise=day.sunrise-start,set=day.sunset-start,t=ms-start
 if(rise<=0||set>=86400000||rise>=set)return hour
 return t<rise?6*t/rise:t<set?6+12*(t-rise)/(set-rise):18+6*(t-set)/(86400000-set)
}
export function sunlight(epochMs:number,day?:SolarDay){
 const hour=solarHour(epochMs,day)
 let i=1
 while(i<stops.length-1&&hour>=stops[i]![0])i++
 const [a,from]=stops[i-1]!,[b,to]=stops[i]!
 const t=(hour-a)/(b-a)
 return {hour,from,to,mix:t*t*(3-2*t)}
}
// How dark it is (0 broad day, 1 full night), for street lamps, lit windows
// and night skies. Eased between the same hours as the island's light.
const darkness:Record<SunTone,number>={night:1,morning:.25,day:0,sunset:.3,dusk:.75}
export function nightfall(epochMs:number,day?:SolarDay){
 const sun=sunlight(epochMs,day)
 return {...sun,night:darkness[sun.from]+(darkness[sun.to]-darkness[sun.from])*sun.mix}
}
