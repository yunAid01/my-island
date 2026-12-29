export type Woods={cut:Record<string,number>,picked:Record<string,number>}
export const woodLimit:number,fruitKinds:number
export function validWoods(v:unknown):v is Woods
export function fruitRow(v:unknown):v is number[]
export function wholeRow(v?:readonly number[]):number[]
