import {shopRow,cropPhotos} from '../workshop/shop-row.ts'
import type {Scene} from 'three'
import {bed} from './crops.ts'
import {dugRows,joinedField,plotSize} from './joined-field.ts'
import {group,box,batch} from '../pets/toys.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {crops,duration,rice,stage,type Settlement} from '../../world/land/settlement.ts'
import {bedSites,railSites,meadows,seedPrices,eastOpen,expansionCost,type Meadow} from '../../world/farming/meadow.ts'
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
 const rails=railSites.map(({x,z,vertical},i)=>{
  const rail=group(root,x,0,z)
  rail.name='garden-rail-'+i
  rail.rotation.y=vertical?Math.PI/2:0
  const length=vertical?4:3.2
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
   joinedField(soil,dug.map(i=>({...bedSites[i]!,y:0,tag:i%12})),{pitchX:3.2,pitchZ:4,width:plotSize,depth:plotSize,join:(a,b)=>a.z===b.z})
  }
  for(const [i,draw] of beds)draw(record?.beds[i]??null,now,t)
 }
}

type Button=(id:string,label:string,disabled?:boolean)=>string
export const seedShop=(s:Settlement,button:Button)=>'<p><b>들판용 씨앗</b> · 직접 일군 밭에 심어요.</p>'+
 crops.map((name,i)=>shopRow(cropPhotos[i]!,name+' 씨앗 × '+(s.seeds?.[i]??0),
 button('seedbuy'+i,seedPrices[i]+'마일 구매',s.miles<seedPrices[i]!))).join('')
export function meadowPanel(s:Settlement,cell:number,seed:number,now:number,button:Button){
 const index=Math.floor(cell/12),m=s.meadow
 const nav='<nav>'+meadows.map(({name},i)=>button('area'+i,i&&!eastOpen(s)?name+' 확장':name,i===index)).join('')+'</nav>'
 if(index===1&&!eastOpen(s)){
  const need=expansionCost-s.miles
  return nav+'<p><b>동쪽 들판 개간</b></p><p>잡초와 돌을 치우고 땅을 고르면 밭 12칸과 울타리 자리 13곳이 더 생겨.</p>'+
   '<div>남쪽 들판 12칸 → 24칸</div>'+
   '<div><span>공사비 '+expansionCost+'마일<br><small>'+(need>0?need+'마일 부족':'공사 후 '+(-need)+'마일')+'</small></span>'+
   button('expandFarm',expansionCost+'마일 내고 착공',need>0)+'</div>'+
   '<p>공사 현장에 도착하면 마일이 차감돼. 가는 도중에는 멈출 수 있어.</p>'
 }
 const units=(i:number)=>s.seeds?.[i]??0
 const spot=(j:number)=>{
  const i=index*12+j,p=m?.beds[i],n=p?stage(p,now):-1
  const label=!p?'잔디':n===-1?'흙':crops[p.crop]!
  const color=!p?'#deecb6':n===-1?'#f1c793':n===3?'#ffde72':n===0?'#c1eded':'#fce6c9'
  return '<button data-job="cell'+i+'" aria-pressed="'+(i===cell)+'" aria-label="'+(j+1)+'번 '+label+
   '" style="padding:9px 0;font-size:13px;background:'+color+';color:#473823;'+
   (i===cell?'outline:3px solid #20776b':'')+'">'+label+'</button>'
 }
 const rail=(j:number)=>{
  const i=index*13+j,set=!!m?.rails.includes(i)
  return '<button data-job="rail'+i+'" aria-pressed="'+set+'" aria-label="울타리 '+(j+1)+'번 '+(set?'걷기':'놓기')+
   '" style="padding:3px 0;min-height:28px;font-size:14px;background:'+(set?'#985b38;color:white':'#eee2c4;color:#806249')+'">'+
   (set?(j>=7?'┃':'━'):'＋')+'</button>'
 }
 let grid='<i></i>'+rail(0)+'<small style="text-align:center">입구</small>'+rail(1)+rail(2)+'<i></i>'
 for(let r=0;r<3;r++)grid+=rail(7+r)+[0,1,2,3].map(c=>spot(r*4+c)).join('')+rail(10+r)
 grid+='<i></i>'+[3,4,5,6].map(rail).join('')+'<i></i>'
 const p=m?.beds[cell],n=p?stage(p,now):-1
 const left=p?Math.ceil(((duration[p.crop]??0)+p.watered-now)/1000):0
 const action=!p?button('till','밭 일구기'):
  p.crop<0?(units(seed)?button('sow',crops[seed]+' 심기'):button('tab3','씨앗 사러 가기'))+' '+button('undo','잔디 복원'):
  n===0?s.can?button('wet','물 주기'):button('tab3','물뿌리개 사러 가기'):
  n===3?button('pick',p.crop===rice?'쌀 수확 +20':'수확 +20'):left+'초 후 수확'
 return nav+
  '<p>잔디를 골라 밭을 일궈 봐. 가장자리의 ＋를 누르면 울타리가 생기고 한 번 더 누르면 걷혀.</p>'+
  '<section style="display:grid;grid-template-columns:44px repeat(4,1fr) 44px;gap:6px;align-items:center;margin-bottom:12px">'+grid+'</section>'+
  '<div class="seeds">'+crops.map((name,i)=>button('seed'+i,(seed===i?'✓ ':'')+name+' '+units(i))).join('')+'</div>'+
  '<div><b>'+(cell%12+1)+'번</b><section>'+action+'</section></div>'+
  (seed===rice?'<small>벼에 물을 주고 2분 30초 뒤 쌀을 수확해 봐.</small>':'<small>수확을 마친 빈 밭은 잔디로 되돌릴 수 있어.</small>')
}
