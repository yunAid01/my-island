import {fish,type Journal} from '../fishing/catalog/fishing.ts'
import {fruitTrees} from '../provisions.ts'
import {crops,produceName,type Settlement} from '../settlement.ts'
import {type BarrelKind} from './gift-store.js'

export type Good={id:string,name:string,held:number}
type Bag={home:Settlement,book:Journal}
export const barrelNames:Record<BarrelKind,{name:string,holds:string}>={
 fishtub:{name:'물고기 통',holds:'물고기'},fruitcrate:{name:'과일 궤짝',holds:'과일'},
 cropbarrel:{name:'농작물 통나무 통',holds:'농작물'},fieldbasket:{name:'들꽃 버섯 바구니',holds:'들꽃과 버섯'}
}
const field=[{name:'들꽃',key:'flower'},{name:'버섯',key:'mushroom'}] as const
const part=(id:string)=>{const at=id.indexOf(':');return [id.slice(0,at),id.slice(at+1)] as const}
export function goodName(id:string){
 const [shelf,key]=part(id),i=Number(key)
 return shelf==='fish'?key:shelf==='fruit'?fruitTrees[i]!.name:shelf==='crop'?produceName(i):field[i]!.name
}
function held({home,book}:Bag,id:string){
 const [shelf,key]=part(id),i=Number(key)
 return (shelf==='fish'?book[key]?.count:shelf==='fruit'?home.fruit?.[i]:shelf==='crop'?home.stock[i]:home.forage?.[field[i]!.key])??0
}
export function goodsFor(bag:Bag,kind:BarrelKind):Good[]{
 const all=kind==='fishtub'?fish.map(f=>'fish:'+f.name):kind==='fruitcrate'?fruitTrees.map((_,i)=>'fruit:'+i):
  kind==='cropbarrel'?crops.map((_,i)=>'crop:'+i):field.map((_,i)=>'field:'+i)
 return all.map(id=>({id,name:goodName(id),held:held(bag,id)})).filter(g=>g.held>0)
}
