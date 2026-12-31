import {slotCount} from '../monsters/roster.ts'
import {ouches} from './ouch.ts'
/** What a fighter tells friends on the same island, so that they see the same fight:
 *  `at` the attacks on them [slot, which round, second leap, mark fixed, seconds since it began, mark x, mark z],
 *  `mv` which stroke of the weapon's own set is being played,
 *  `hp` the monster they last struck [slot, life, what is left], `ouch` the last blow taken [count, kind, side]. */
export type FightPose={at?:[number,number,0|1,0|1,number,number,number][],hp?:[number,number,number],ouch?:[number,number,1|-1],mv?:number}
const whole=(n:unknown,most:number):n is number=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<=most
const near=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<400
export function validFight(f:unknown):f is FightPose{
 if(!f||typeof f!=='object'||Array.isArray(f)||Object.keys(f).some(k=>!['at','hp','ouch','mv'].includes(k)))return false
 const {at,hp,ouch,mv}=f as FightPose
 return (mv===undefined||whole(mv,15))&&(at===undefined||Array.isArray(at)&&at.length>0&&at.length<=2&&at.every(a=>Array.isArray(a)&&a.length===7&&whole(a[0],slotCount-1)&&whole(a[1],999)&&whole(a[2],1)&&whole(a[3],1)&&typeof a[4]==='number'&&a[4]>=0&&a[4]<=4&&near(a[5])&&near(a[6])))&&
  (hp===undefined||Array.isArray(hp)&&hp.length===3&&whole(hp[0],slotCount-1)&&whole(hp[1],Number.MAX_SAFE_INTEGER)&&whole(hp[2],60))&&
  (ouch===undefined||Array.isArray(ouch)&&ouch.length===3&&whole(ouch[0],999)&&whole(ouch[1],ouches.length-1)&&(ouch[2]===1||ouch[2]===-1))
}
export const publicFight=(f:FightPose):FightPose=>structuredClone({...(f.at?{at:f.at}:{}),...(f.hp?{hp:f.hp}:{}),...(f.ouch?{ouch:f.ouch}:{}),...(f.mv!==undefined?{mv:f.mv}:{})})
/** What must be told at once: an attack that begins or fixes its mark, a blow taken, a monster beaten. */
const eventful=(f?:FightPose)=>f&&(f.at||f.hp||f.ouch)?f:undefined
export const fightKey=(p?:FightPose,f=eventful(p))=>f&&[f.at?.map(a=>a.slice(0,4)),f.ouch?.[0],f.hp?.[2]===0&&f.hp.slice(0,2)]
/** Without what merely runs on, so that nothing is sent only because time has passed. */
export const fightStill=(p?:FightPose,f=eventful(p))=>f&&{at:f.at?.map(a=>a[3]?[...a.slice(0,4),a[5],a[6]]:a.slice(0,3)),hp:f.hp,ouch:f.ouch}
