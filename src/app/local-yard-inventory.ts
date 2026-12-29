import {items,type ItemKind} from '../world/construction/catalog.ts'
import type {Site} from './local-content-state.ts'
export const yardPrices={bench:25,tree:45,flowers:15,log:20,lantern:15,tank:360} as const satisfies Partial<Record<ItemKind,number>>
type Kind=keyof typeof yardPrices
export type YardOwner='a'|'b'
export type YardToken={id:string,owner:string,kind:Kind}
export type LocalDecoration={site:Site,kind:ItemKind,yaw:number,owner:string,token?:string}
export type YardInventory={decor:LocalDecoration[],decorBag?:YardToken[]}
const owner=(who:string):who is YardOwner=>who==='a'||who==='b'
const kind=(k:unknown):k is Kind=>typeof k==='string'&&Object.hasOwn(yardPrices,k)
export const yardBag=(state:YardInventory,who:string)=> (state.decorBag??[]).filter(v=>v.owner===who)
const tokenFor=(d:LocalDecoration)=>d.token??'legacy:'+d.site.id
export function buyYardProp(s:YardInventory,who:string,k:unknown,id:string){
 if(!owner(who)||!kind(k)||!id||s.decor.some(d=>tokenFor(d)===id)||(s.decorBag??[]).some(d=>d.id===id)||(s.decorBag??[]).length+s.decor.length>=48)return null
 return {decor:s.decor,decorBag:[...s.decorBag??[],{id,owner:who,kind:k}],price:yardPrices[k]}
}
export function placeYardProp(s:YardInventory,who:string,id:string,site:Site,yaw:number){
 const v=yardBag(s,who).find(d=>d.id===id)
 if(!owner(who)||!v||!Number.isFinite(yaw)||s.decor.length>=24||s.decor.some(d=>d.site.id===site.id||tokenFor(d)===id)||!site.id||![site.x,site.y,site.z,site.w,site.d].every(Number.isFinite))return null
 return {decor:[...s.decor,{site,kind:v.kind,yaw,owner:who,token:v.id}],decorBag:(s.decorBag??[]).filter(d=>d.id!==id)}
}
export function retrieveYardProp(s:YardInventory,who:string,siteId:string){
 const old=s.decor.find(d=>d.site.id===siteId&&d.owner===who)
 if(!owner(who)||!old||!kind(old.kind)||!items[old.kind])return null
 const id=tokenFor(old)
 if((s.decorBag??[]).some(v=>v.id===id))return null
 return {decor:s.decor.filter(d=>d!==old),decorBag:[...s.decorBag??[],{id,owner:who,kind:old.kind}]}
}
export function validYardBag(v:unknown):YardToken[]{
 if(!Array.isArray(v)||v.length>48)return []
 const seen=new Set<string>()
 return v.filter((x):x is YardToken=>!!x&&owner(x.owner)&&kind(x.kind)&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=80&&!seen.has(x.id)&&!!seen.add(x.id))
}
