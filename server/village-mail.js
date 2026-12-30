import {validLetter,withRow} from './village-rows.js'
import {validWorldSeat} from './world-membership.js'
import {seatsOf} from '../src/world/accounts/four-worlds.js'
import {validMailStyle,mailStyle} from '../src/world/mail/mail-style.js'

const seats=member=>member?.four?seatsOf(member.world):4
const success={code:200,data:{ok:true}},invalid={code:400}
export async function villageMail(key,player,body,member=null,row=withRow){
 if(!Number.isInteger(player)||player<0||player>=seats(member)||member&&!member.four&&(member.role!==player||!validWorldSeat(member.world,player)))return {code:403}
 const {op,id}=body
 const size=Object.keys(body).length
 if(op==='villageRead'){
  if(size!==1)return invalid
  const read=slot=>row(key,slot,({letters,letterStyles})=>({result:letters
   .filter(l=>l.role===player||l.to===player)
   .map(({id,role,to,time,text})=>({id,role,to,time,text,...(letterStyles?.[id]===undefined?{}:{style:letterStyles[id]})}))}),member)
  const letters=(await Promise.all([read(0),read(1)])).flat().sort((a,b)=>b.time-a.time)
  return {code:200,data:{letters}}
 }
 if(op==='villageRemove'){
  if(size!==2||typeof id!=='string'||!id.startsWith(player+'-')||!/^\d-[a-f0-9-]{36}$/.test(id))return invalid
  return row(key,player%2,data=>{
   const index=data.letters.findIndex(l=>l.role===player&&l.id===id)
   if(index!==-1){data.letters.splice(index,1);if(data.letterStyles)delete data.letterStyles[id]}
   return {write:index!==-1,result:success}
  },member)
 }
 if(op!=='villageSend'||size!==(Object.hasOwn(body,'style')?5:4)||Object.hasOwn(body,'style')&&!validMailStyle(body.style)||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof body.text!=='string')return invalid
 const letter={role:player,to:body.to,id:player+'-'+id,text:body.text.trim(),time:Date.now()}
 if(!validLetter(letter,seats(member))||member&&!member.four&&!validWorldSeat(member.world,letter.to))return invalid
 return row(key,player%2,data=>{
  const {letters}=data
  const own=letters.filter(l=>l.role===player)
  const existing=own.find(l=>l.id===letter.id)
  if(existing)return {result:existing.to===letter.to&&existing.text===letter.text&&mailStyle(data.letterStyles?.[existing.id])===mailStyle(body.style)?success:{code:409}}
  if(own.length>=20)return {result:{code:422}}
  letters.push(letter)
  if(body.style&&body.style!=='cream')(data.letterStyles??={})[letter.id]=body.style
  return {write:true,result:success}
 },member)
}
