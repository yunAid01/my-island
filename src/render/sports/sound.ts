import {menuSound} from '../hud/ui-feel.ts'
import {effectContext} from '../room/room-sound.ts'
import type {Sport} from '../../world/sports/courts.ts'
import type {Touch} from '../../world/sports/flight.ts'

type Tone=readonly [type:OscillatorType,from:number,to:number,long:number,loud:number]
const floor:Record<Sport,Tone>={tennis:['sine',520,240,.07,.05],hoops:['sine',150,62,.13,.12],futsal:['sine',170,90,.08,.05]}
const tones:Partial<Record<Touch|'racket'|'kick'|'win'|'lose',Tone>>={
 net:['triangle',210,110,.12,.05],wall:['triangle',330,160,.12,.05],rim:['square',620,560,.1,.018],board:['triangle',240,120,.1,.08],post:['triangle',900,840,.22,.05],
 save:['sine',190,90,.12,.1],hoop:['triangle',900,2100,.16,.028],goal:['triangle',500,1000,.3,.06],racket:['triangle',760,330,.09,.1],kick:['sine',230,70,.11,.13],
 win:['triangle',660,1320,.28,.05],lose:['triangle',440,300,.26,.035]}
/** One short tone a touch, softer the further away the court is. */
export function courtSound(sport:Sport,what:Touch|'racket'|'kick'|'win'|'lose',far:number){
 const loud=Math.max(0,1-far/24)**2,tone=what==='floor'?floor[sport]:tones[what]
 if(!tone||loud<.02||!menuSound()||typeof navigator!=='undefined'&&navigator.userActivation?.hasBeenActive===false)return
 const ctx=effectContext();if(!ctx)return
 const [type,from,to,long,level]=tone,o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+long)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level*loud,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+long)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+long+.02)
}
