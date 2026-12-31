import {shopRow,cropPhotos} from '../workshop/shop-row.ts'
import type {Scene} from 'three'
import {farmPitch} from '../../world/farming/fields.ts'
import {bed} from './crops.ts'
import {dugRows,joinedField,plotSize} from './joined-field.ts'
import {group,box,batch} from '../pets/toys.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {crops,duration,rice,stage,type Settlement} from '../../world/land/settlement.ts'
import {bedSites,railSites,seedPrices,type Meadow} from '../../world/farming/meadow.ts'
import {farmSite} from './farm-site.ts'
export {expansionSeconds,frameExpansion} from './farm-site.ts'

function patch(parent:ReturnType<typeof group>,i:number){
 const {x,z}=bedSites[i]!,root=group(parent,x,0,z)
 root.name='meadow-'+i
 const rows=group(root),render=bed(root,0,0,i%12)
 dugRows(rows)
 batch(rows)
 return (p:Meadow['beds'][number],now:number,t:number)=>{
  root.visible=!!p
  render(p?stage(p,now):-1,p?.crop??-1,t)
 }
}
export function meadowView(home:Scene){
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const site=farmSite(root)
 const beds=new Map<number,ReturnType<typeof patch>>()
 const soil=group(root)
 soil.name='meadow-soil'
 let surface=''
 const rails=railSites.map(({x,z,vertical,length},i)=>{
  const rail=group(root,x,0,z)
  rail.name='garden-rail-'+i
  rail.rotation.y=vertical?Math.PI/2:0
  for(const side of [-1,1]){
   const u=side*(length/2-.156)
   box(rail,0x995730,u,.477,0,.179,.974,.193)
   box(rail,0xffe6a9,u,.976,0,.211,.098,.236)
  }
  for(const y of [.274,.688])box(rail,0xce874a,0,y,.047,length,.152,.118)
  box(rail,0xf2b261,0,.482,-.04,length-.32,.102,.098).rotation.z=(i%2?1:-1)*.175
  batch(rail)
  rail.visible=false
  return rail
 })
 return (record:Meadow|undefined,now:number,t:number,expanded=false,building?:number)=>{
  site(expanded,building)
  for(const [i,rail] of rails.entries())rail.visible=!!record?.rails.includes(i)
  record?.beds.forEach((p,i)=>{if(p&&!beds.has(i))beds.set(i,patch(root,i))})
  const dug=bedSites.flatMap((_,i)=>record?.beds[i]?[i]:[]),stamp=dug.join()
  if(stamp!==surface){
   surface=stamp
   // Neighbours in a row grow together; the lanes between rows stay grass.
   joinedField(soil,dug.map(i=>({...bedSites[i]!,y:0,tag:i%12})),
    {pitchX:farmPitch.col,pitchZ:farmPitch.row,width:plotSize,depth:plotSize,join:(a,b)=>a.z===b.z})
  }
  for(const [i,draw] of beds)draw(record?.beds[i]??null,now,t)
 }
}

type Button=(id:string,label:string,disabled?:boolean)=>string
export const seedShop=(s:Settlement,button:Button)=>'<p><b>씨앗</b> · 빈 밭에 서면 그 자리에서도 살 수 있어요.</p>'+
 crops.map((name,i)=>shopRow(cropPhotos[i]!,name+' 씨앗 × '+(s.seeds?.[i]??0),
 button('seedbuy'+i,seedPrices[i]+'마일 구매',s.miles<seedPrices[i]!))).join('')
