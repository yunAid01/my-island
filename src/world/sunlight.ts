// Art-directed hours in Korea. The elapsed animation clock can wrap or pause.
const stops=[
 [0,'night'],[5,'night'],[6,'morning'],[8.5,'day'],[16,'day'],
 [18,'sunset'],[19,'dusk'],[20,'night'],[24,'night']
] as const
export type SunTone=typeof stops[number][1]
export function sunlight(epochMs:number){
 const hour=((epochMs/3600000+9)%24+24)%24
 let i=1
 while(i<stops.length-1&&hour>=stops[i]![0])i++
 const [a,from]=stops[i-1]!,[b,to]=stops[i]!
 const t=(hour-a)/(b-a)
 return {hour,from,to,mix:t*t*(3-2*t)}
}
