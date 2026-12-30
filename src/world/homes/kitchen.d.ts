import type {Settlement} from '../land/settlement.ts'
export function transfer(s:Settlement,i:number,deposit:boolean):boolean
export function prepare(s:Settlement,i:number,quantity?:number):boolean
export function maxPrepareQuantity(s:Settlement,i:number):number
export function eat(s:Settlement,i:number):boolean
export function serveFruit(s:Settlement,i:number):boolean
