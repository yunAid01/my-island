// How the exchange writes miles, rates and times.
import {minute} from '../../world/stock-market.ts'

export const hour=60*minute
export const num=(n:number)=>n.toLocaleString('ko-KR')
export const signed=(n:number)=>(n>0?'▲ ':n<0?'▼ ':'')+num(Math.abs(n))
export const rate=(d:number)=>(d>.0005?'▲ ':d<-.0005?'▼ ':'')+(Math.abs(d)>.0005?Math.abs(d*100).toFixed(1)+'%':'그대로')
export const tone=(d:number)=>d>.0005?'up':d<-.0005?'down':'flat'
export const clock=(t:number,long:boolean)=>{const d=new Date(t+9*hour),h=d.getUTCHours();return (long?(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일 ':'')+(h<12?'오전 ':'오후 ')+(h%12||12)+'시'+(long?'':' '+String(d.getUTCMinutes()).padStart(2,'0')+'분')}
export const ago=(ms:number)=>ms<hour?Math.max(1,Math.floor(ms/minute))+'분 전':Math.floor(ms/hour)+'시간 전'
