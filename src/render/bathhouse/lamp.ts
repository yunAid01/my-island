import type {Panes} from '../island-rail/parts.ts'
import type {Joiner} from '../parts/house-kit.ts'
import {turned} from './kit.ts'

/** A stone lantern; one that stands on something starts at `y`. */
export function lamp(k:Joiner,glow:Panes,x:number,z:number,y=0){
 const c=0xb2ada2
 turned(k,c,x,y,z,[[0,0],[.33,0],[.33,.1],[.24,.18],[.13,.24],[.115,.8],[.2,.88],[.3,.95],[.3,1.02],[0,1.02]],6)
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;k.box(c,x+.2*Math.sin(a),y+1.17,z+.2*Math.cos(a),.08,.32,.08,{ry:a})}
 glow.box(x,y+1.17,z,.24,.28,.24)
 turned(k,c,x,y+1.32,z,[[0,0],[.42,.0],[.45,.06],[.24,.2],[.1,.26],[.1,.32],[.13,.38],[.05,.5],[0,.52]],6);k.ball(0x86ad5c,x+.12,y+1.5,z-.05,.14,.05,.12)
}
