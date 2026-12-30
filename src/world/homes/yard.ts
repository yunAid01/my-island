import {homeSites,hillLot,yardMiddle} from '../homestead/sites.ts'
import {highlandLevel} from '../homestead/hill-steps.ts'
// Fixed slots keep duplicate pieces distinct when a player moves or retrieves one.
export type YardKind='bench'|'bloom'|'post'|'mill'|'table'|'light'|'fir'|'snowman'|'gifts'|'cane'|'wreath'|'brazier'
export type Placement=[number,number,number]
export type Yard=Array<'bag'|null|Placement>
type Stock={wood:number,miles:number}
type Recipe=Stock & {kind:YardKind,name:string}
function item(kind:YardKind,name:string,wood=0,miles=0):Recipe{return {kind,name,wood,miles}}
export const recipes=[
 item('bench','노을 벤치'),item('bloom','튤립 상자'),item('light','별빛 등불'),
 item('post','냥이 우편함',0,25),item('mill','바람개비',2,20),item('table','둘이서 찻상',1,15),
 item('bloom','튤립 상자',0,15),item('light','별빛 등불',1,10),
 item('bench','노을 벤치',2,15),item('bloom','튤립 상자',0,15),
 item('fir','첫눈 트리',0,120),item('snowman','산타 눈사람',0,75),item('gifts','리본 선물',0,35),
 item('cane','사탕 지팡이',0,25),item('wreath','종소리 리스',0,50),item('brazier','돌 모닥불',0,60),
 item('fir','첫눈 트리',0,120),item('cane','사탕 지팡이',0,25),item('gifts','리본 선물',0,35),item('wreath','종소리 리스',0,50)
] as const
export const starterYard=():Yard=>recipes.map(r=>r.wood||r.miles?null:'bag')
export const cellSize=1.8
// A seat keeps its saved cells; the plot they lie on follows its own home.
let firstRole=0
export const chooseYards=(guest:boolean|0|2|4)=>{firstRole=guest===true?2:Number(guest)}
// The fifth seat has no housemate, so its second local seat has no yard.
export const hasYard=(owner:number)=>firstRole+owner<=hillLot
export const yardLevel=(owner:number)=>firstRole+owner===hillLot?highlandLevel:0
const nowhere={x:0,z:-9999}
const middle=(owner:number)=>hasYard(owner)?yardMiddle(firstRole+owner):nowhere
export const nearYard=(x:number,z:number)=>homeSites.some((_,role)=>{const m=yardMiddle(role);return Math.abs(x-m.x)<8.75&&Math.abs(z-m.z-2.7)<4.4})
export const yardCell=(owner:number,col:number,row:number)=>{const m=middle(owner);return {x:m.x+(col-4)*cellSize,z:m.z+row*cellSize}}
export function cellAt(owner:number,x:number,z:number):[number,number]|null{
 const m=middle(owner),col=Math.round((x-m.x)/cellSize+4),row=Math.round((z-m.z)/cellSize)
 return col>=0&&col<9&&row>=0&&row<4?[col||0,row||0]:null
}
function legal(v:unknown):v is Placement{
 if(!Array.isArray(v)||v.length!==3||Object.keys(v).length!==3||!v.every(Number.isInteger))return false
 const [c,r,d]=v
 return c>=0&&c<=8&&c!==4&&r>=0&&r<4&&d>=0&&d<4
}
export function validYard(v:unknown):v is Yard{
 if(!Array.isArray(v)||(v.length!==10&&v.length!==recipes.length)||Object.keys(v).length!==v.length)return false
 const used=new Set<number>()
 for(const a of v){
  if(a==='bag'||a===null)continue
  if(!legal(a))return false
  const k=a[0]+a[1]*9
  if(used.has(k))return false
  used.add(k)
 }
 return true
}
export function extendYard(yard:Yard):Yard{
 return yard.length===10?[...yard,...starterYard().slice(10)]:yard
}
export function canChange(yard:Yard,stock:Stock,i:number,target:Placement|'bag'){
 const recipe=recipes[i]
 if(!Number.isInteger(i)||!recipe||i>=yard.length)return '소품을 골라 줘.'
 if(target==='bag')return Array.isArray(yard[i])?'':'이미 마당에 놓인 소품만 챙길 수 있어.'
 if(!legal(target))return '집으로 가는 가운데 길은 비워 둬.'
 if(yard.some((v,j)=>j!==i&&Array.isArray(v)&&v[0]===target[0]&&v[1]===target[1]))return '다른 소품이 있어. 빈칸을 골라 줘.'
 if(yard[i]===null){
  if(stock.wood<recipe.wood)return '도구에서 나무를 베어 목재를 모아 줘.'
  if(stock.miles<recipe.miles)return '마일이 조금 더 필요해.'
 }
 return ''
}
export function changeYard(yard:Yard,stock:Stock,i:number,target:Placement|'bag'){
 const error=canChange(yard,stock,i,target)
 if(error)return error
 if(yard[i]===null){
  stock.wood-=recipes[i]!.wood
  stock.miles-=recipes[i]!.miles
 }
 yard[i]=target==='bag'?target:[...target]
 return ''
}
export function checkPosition(owner:number,cell:Placement|'bag',people:readonly {x:number,z:number}[]){
 if(cell==='bag')return ''
 const {x,z}=yardCell(owner,cell[0],cell[1])
 return people.some(p=>Math.abs(p.x-x)<1.16&&Math.abs(p.z-z)<1.16)?'친구가 있는 자리야. 옆 칸에 놓아 볼까?':''
}
export function blocksYard(yard:Yard,owner:number,x:number,z:number){
 const m=middle(owner)
 if(Math.abs(x-m.x)>8.6||z<m.z-1.3||z>m.z+6.7)return false
 return yard.some((slot,i)=>{
  if(!Array.isArray(slot))return false
  const pos=yardCell(owner,slot[0],slot[1]),dx=Math.abs(x-pos.x),dz=Math.abs(z-pos.z)
  const kind=recipes[i]!.kind
  if(kind==='bench'||kind==='bloom')return slot[2]%2?dx<.75&&dz<1.09:dx<1.09&&dz<.75
  return Math.hypot(dx,dz)<(kind==='table'?.94:.76)
 })
}
