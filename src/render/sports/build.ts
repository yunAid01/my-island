import type * as T from 'three'
import {highlandLevel as y} from '../../world/homestead/highland.ts'
import {courtHalf,courts,type Sport} from '../../world/sports/courts.ts'
import {flightOf,type Play} from '../../world/sports/rules.ts'
import {parkPaint} from '../highland/park/materials.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'
import {courtFloor} from './floor.ts'
import {courtFrames,fenceHigh} from './frames.ts'
import {ball} from './gear.ts'
import type {rivalFigure} from './players.ts'
import {courtSound} from './sound.ts'

/** What stands of one court; the boards over the gate come last in `parts`. */
export type BuiltCourt={sport:Sport,parts:T.Object3D[],ball:T.Mesh,rival?:ReturnType<typeof rivalFigure>,heard:number,seq:number}
export function buildCourt(root:T.Group,sport:Sport):BuiltCourt{
 const c=courts[sport],paint=parkPaint().stone.clone();paint.name='court-coat';paint.bumpScale=.25;paint.roughness=.95
 const frames=courtFrames(c,y),floor=courtFloor(c,y,paint),b=ball(sport)
 const boards=[-1,1].map(s=>{
  const board=group(root,c.x+c.gateX,y+fenceHigh+.66,c.z+c.gate*(courtHalf(c).z-.12)+s*.09);board.rotation.y=s>0?0:Math.PI
  wallSign(board,c.name,2,.5,0,0,0,['#fff1cc','#ae7a46','#704527']);return board
 })
 root.add(frames,floor,b)
 return {sport,parts:[frames,floor,...boards],ball:b,heard:0,seq:-1}
}
/** The noises of a play, each once and at its moment. */
export function courtNoise(b:BuiltCourt,play:Play|undefined,a:number,far:number){
 if(!play)return
 if(play.seq!==b.seq){b.seq=play.seq;b.heard=0;if(play.launch&&b.sport!=='hoops')courtSound(b.sport,b.sport==='tennis'?'racket':'kick',far)}
 if(!play.launch)return
 const {marks}=flightOf(b.sport,play.launch)
 while(b.heard<marks.length&&marks[b.heard]!.t<=a){const m=marks[b.heard++]!;if(a-m.t<.3)courtSound(b.sport,m.what,far)}
}
