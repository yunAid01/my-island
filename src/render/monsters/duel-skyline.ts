import type {Stone} from './floor/crest.ts'
import {type Island,type Palette,cos,PI,sides,bay} from './backdrop/stone.ts'
import {observatory,belfry,mine} from './backdrop/near.ts'
import {glacier,ruin,wreck,hourglass,treehouse} from './backdrop/far.ts'
import {edging} from './backdrop/edging.ts'

export function skyline(g:Stone,id:Island,colors:Palette){
 const tower=bay(g,PI,27.08)
 const landmark={moon:observatory,sky:belfry,ice:glacier,desert:hourglass,lava:mine,amazon:ruin,squirrel:treehouse,deep:wreck}
 // Carry the themed pieces on actual stone ledges behind the gallery.
 for(let i=-7;i<=7;i++){
  const a=PI+i*.038
  g.band(colors[0],a-.019,a+.019,24.97,30.31,1.46)
  g.wall(colors[1],a-.019,a+.019,30.29,-3.22,1.46)
 }
 landmark[id](g,tower,colors)
 for(const side of sides){
  edging(id,g,bay(g,PI+side*1.583,23.199),colors)
  edging(id,g,bay(g,PI+side*.623,27.131),colors)
 }
 // Underslung corbels cast a shadow below the rim, never over the fighter.
 for(let i=-8;i<=8;i++){
  const a=i*.16,m=bay(g,a,21.465)
  m.plank(colors[1],0,-1.753,.49,1.519,2.886,.93)
  m.plank(colors[0],0,-.691,.025,1.651,1.035,1.18)
  m.plank(colors[4],0,-.141,-.017,1.731,.101,1.315)
  m.post(colors[5],0,-1.123,-.262,.556,0,-2.527+.779*cos(i),5)
 }
}
