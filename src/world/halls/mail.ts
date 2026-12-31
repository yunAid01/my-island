import type {Post} from '../build/mail.ts'
import {letters} from '../build/save.js'
import {bedSize,readNumber,validBeds,type Halls} from './save.js'
import type {Hall} from './own-rooms.ts'
// Both halls of one player travel to friends as one text: how many things stand
// in the greenhouse (two letters), then those, then the insect house.
export const joinHalls=(h:Pick<Halls,Hall>)=>{const n=h.garden.length/bedSize;return letters[Math.floor(n/64)]!+letters[n%64]!+h.garden+h.bugs}
export function splitHalls(text:string):Record<Hall,string>{
 const cut=2+readNumber(text,0,2)*bedSize
 return {garden:text.slice(2,cut),bugs:text.slice(cut)}
}
export function validShared(v:unknown){
 if(typeof v!=='string'||!/^[-\w]{2,}$/.test(v)||2+readNumber(v,0,2)*bedSize>v.length)return false
 const {garden,bugs}=splitHalls(v)
 return validBeds(garden)&&validBeds(bugs,true)
}
export const hallPost:Post={ask:'halls-ask',send:'halls',shelf:'kkuik.halls.v1.',valid:validShared}
