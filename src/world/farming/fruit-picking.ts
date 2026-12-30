import {changeFruit,fruitTrees} from '../shops/provisions.ts'
import type {Settlement} from '../land/settlement.ts'
// The village's own apple trees and wild coconut palms: pick the fruit and the
// tree stays, or fell it for timber and wait for it to grow back.
export const applesPerTree=2,appleRest=20*60000
export const coconut={count:2,miles:12,rest:20*60000} as const
export const validPicked=(v:unknown,trees:number):v is number[]=>Array.isArray(v)&&v.length===trees&&v.every(n=>Number.isSafeInteger(n)&&n>=0)
// Fruit hangs once the tree stands again and its last picking has regrown.
export const fruitReady=(s:Pick<Settlement,'cut'|'picked'>,i:number)=>Math.max(s.cut[i]??Infinity,s.picked?.[i]??0)
export function pickApples(s:Settlement,i:number,now:number){
 if(!Number.isInteger(i)||i<0||i>=s.cut.length||!Number.isSafeInteger(now+appleRest)||now<0||fruitReady(s,i)>now)return 0
 if(!Number.isSafeInteger((s.fruit?.[0]??0)+applesPerTree))return 0
 for(let n=0;n<applesPerTree;n++)if(!changeFruit(s,0,'store'))return n
 const picked=s.picked&&s.picked.length===s.cut.length?s.picked:s.cut.map(()=>0)
 picked[i]=now+appleRest;s.picked=picked
 return applesPerTree
}
export function pickCoconuts(s:Pick<Settlement,'miles'>,rests:number[],i:number,now:number){
 if(!Number.isInteger(i)||i<0||i>=rests.length||rests[i]!>now||!Number.isSafeInteger(s.miles+coconut.miles)||!Number.isSafeInteger(now+coconut.rest)||now<0)return false
 s.miles+=coconut.miles;rests[i]=now+coconut.rest
 return true
}
export function wait(ms:number){const m=Math.max(1,Math.ceil(ms/60000));return m>=60?'1시간쯤':m+'분'}
export const appleName=fruitTrees[0].name
