import type {Yard} from './yard.ts'

export const brazierSlot=15
export const fireDuration=10*60*1000

export function burning(until:number,now:number){
 return Number.isSafeInteger(until)&&until>now
}

// The requested action is explicit. A late "put out" click must never
// spend the next piece of wood if the fire died on its own in the meantime.
export function changeFire(stock:{wood:number},yard:Yard,until:number,light:boolean,now:number){
 if(!Array.isArray(yard[brazierSlot]))return {until,error:'먼저 화로를 마당에 놓아 줘.'}
 if(!Number.isSafeInteger(now+fireDuration)||now<0)return {until,error:'시간을 확인해 줘.'}
 if(burning(until,now)===light)return {until,error:light?'이미 불이 타고 있어.':'불이 다 꺼졌어.'}
 if(!light)return {until:0,error:''}
 if(!Number.isSafeInteger(stock.wood)||stock.wood<1)return {until,error:'불쏘시개를 만들 목재가 1개 필요해.'}
 stock.wood--
 return {until:now+fireDuration,error:''}
}
