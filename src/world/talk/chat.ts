import {isRole} from './pair.ts'
export const historyLimit=50
export const chatRetentionMs=60*60*1000
export const chatExpired=(received:number,now:number)=>Number.isFinite(received)&&Number.isFinite(now)&&now-received>=chatRetentionMs
export type Chat={role:number,id:string,text:string}
export function chatText(raw:unknown){
 if(typeof raw!=='string'||raw.length>120)return ''
 return raw.replace(/[\u0000-\u001f\u007f]/g,' ').trim()
}
export function readChat(value:unknown,role:number):Chat|null{
 if(!value||typeof value!=='object')return null
 const m=value as Chat,text=chatText(m.text)
 if(!isRole(role)||!isRole(m.role)||role===m.role||!text||typeof m.id!=='string'||!/^[\w-]{1,64}$/.test(m.id))return null
 return {role:m.role,id:m.id,text}
}

export function chatShortcut(event:{code:string,repeat?:boolean,isComposing?:boolean,metaKey?:boolean,ctrlKey?:boolean,altKey?:boolean}){
 return ['KeyC','Slash','Enter','NumpadEnter'].includes(event.code)&&
  !event.repeat&&!event.isComposing&&!event.metaKey&&!event.ctrlKey&&!event.altKey
}
