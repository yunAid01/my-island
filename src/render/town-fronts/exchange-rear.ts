import type {Joiner} from '../parts/house-kit.ts'
import {coin,gold,windowFrame} from './parts.ts'

// The back of the exchange is a quiet ledger office, not a second entrance.
// Its shallow stonework, window sills and relief stay within the existing lot.
export function exchangeRear(k:Joiner,trim:number){
 const teal=0x307866,deeper=0x22564a,pale=0xf9e8c9,buff=0xc8a87d
 k.within(0,0,-1.78,{ry:Math.PI},()=>{
  k.box(buff,0,.48,.045,5.35,.26,.13)
  k.box(trim,0,.66,.065,5.35,.10,.15)
  // Four engaged pilasters rise from the foundation to the entablature.
  for(const x of [-2.42,-.76,.76,2.42]){
   k.box(buff,x,.53,.10,.36,.22,.26)
   k.box(pale,x,1.74,.065,.24,2.30,.15)
   k.box(trim,x,2.88,.10,.38,.18,.25)
  }
  k.box(trim,0,2.99,.085,5.35,.18,.20)
  for(let i=0;i<23;i++)k.box(pale,-2.53+i*.23,3.1,.10,.10,.085,.17)
  // Recessed teal sash windows with deep stone headers and supported flower sills.
  for(const s of [-1,1]){
   const x=s*1.58
   k.box(buff,x,1.77,.035,1.38,1.62,.12)
   k.box(deeper,x,1.77,.105,1.14,1.38,.055)
   k.box(0xadc9c1,x,1.77,.141,1.04,1.28,.035)
   windowFrame(k,teal,x,1.77,.17,1.04,1.28,2)
   k.box(pale,x,2.54,.11,1.43,.14,.22)
   k.box(trim,x,.89,.12,1.40,.12,.23)
   for(const e of [-1,1])k.box(buff,x+e*.46,.77,.1,.16,.16,.18)
   k.box(deeper,x,.99,.15,1.28,.11,.20)
   for(let j=0;j<6;j++){
    k.ball(0x648d54,x-.51+j*.205,1.08,.15,.11,.07,.08)
    k.ball(j%2?0xffd775:0xf0e4bd,x-.51+j*.205,1.14,.19,.055,.06,.055)
   }
  }
  // The central stationery cabinet is a blind architectural panel, not a usable door.
  k.box(buff,0,1.67,.045,1.12,1.92,.13)
  k.box(deeper,0,1.67,.12,.97,1.77,.055)
  for(let i=0;i<3;i++)k.box(teal,-.30+i*.30,1.67,.154,.265,1.64,.032)
  for(const y of [1.08,2.19])k.box(gold,0,y,.18,.92,.075,.034)
  k.box(trim,0,2.62,.09,1.31,.18,.20)
  k.box(pale,0,2.77,.09,.78,.11,.20)
  k.box(gold,0,1.67,.185,.30,.18,.04)
 })
 // A smaller back-gable seal repeats the front's golden acorn insignia.
 k.within(0,0,-1.61,{ry:Math.PI},()=>{coin(k,0,3.74,.035,.34)})
}
