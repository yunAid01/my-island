export type Mark=[kind:number,x:number,y:number,size:number,turn:number]
export type Line=[ink:number,width:number,points:number[]]
export type Word=[text:string,ink:number,x:number,y:number,size:number,turn:number]
export type Decor={frame:number,filter:number,marks:Mark[],lines:Line[],words:Word[]}
export type PhotoCard={id:string,taken:number,place:string,thumb:string,decor:Decor,hung:boolean,home:boolean}
export type StoredPhoto=PhotoCard&{image:string}
export type HungPhoto={id:string,seat:number,taken:number,decor:Decor}
export type PhotoChange={op:'add',id:string,taken:number,place:string,image:string,thumb:string}|{op:'edit',id:string,decor:Decor,thumb:string}|{op:'hang'|'home',id:string,on:boolean}|{op:'remove',id:string}
export type PhotoRequest=PhotoChange|{op:'list'}|{op:'wall'}|{op:'image',id:string}
export type Refusal=''|'invalid'|'full'|'missing'|'wall'
export const photoLimit:24
export const hungLimit:3
export const imageMax:number
export const thumbMax:number
export const frames:readonly string[]
export const filters:readonly string[]
export const stickers:readonly string[]
export const inks:readonly string[]
export const penWidths:readonly number[]
export const markLimit:number
export const lineLimit:number
export const pointLimit:number
export const wordLimit:number
export const wordLength:number
export const photoOps:readonly string[]
export function emptyDecor():Decor
export function cleanWord(text:string):string
export function validDecor(value:unknown):value is Decor
export function validId(value:unknown):value is string
export function validImage(value:unknown,most?:number):value is string
export function validPhotoRequest(value:unknown):value is PhotoRequest
export function applyPhoto(list:StoredPhoto[],change:PhotoChange):Refusal
