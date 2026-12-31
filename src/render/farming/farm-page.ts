import {farmHalf,farmSoil,isShared,type Soil} from '../../world/farming/farm-beds.ts'
import {farmFields} from '../../world/farming/fields.ts'
import type {FieldScope} from '../../world/farming/field-access.ts'
import {eastOpen,expansionCost,seedPrices} from '../../world/farming/meadow.ts'
import {crops,duration,produceName,rice,stage,type Settlement} from '../../world/land/settlement.ts'

type Button=(id:string,label:string,disabled?:boolean)=>string
type Input={s:Settlement,plots:readonly Soil[],slot:number,seed:number,now:number,scope:FieldScope,online:boolean,button:Button}
const css=`
#studio .farmGrid{display:grid;grid-template-columns:36px 1fr 36px;gap:6px;align-items:stretch;margin:10px 0 12px}
#studio .farmGrid>div{border:0;padding:0;margin:0;min-width:0}
#studio .farmGrid .soil{grid-column:2;display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:6px}
#studio .farmGrid .soil button{padding:9px 0;min-height:42px;font-size:14px;color:#473823}
#studio .farmGrid .soil button[aria-pressed=true]{outline:3px solid #20776b}
#studio .farmGrid .edge{grid-column:2;display:flex;gap:6px}#studio .farmGrid .side{grid-column:1;display:flex;flex-direction:column;gap:6px}
#studio .farmGrid :is(.edge,.side)>*{flex:1;padding:2px 0;min-height:28px;font-size:14px;text-align:center;background:#eee2c4;color:#806249}
#studio .farmGrid :is(.edge,.side)>[aria-pressed=true]{background:#985b38;color:#fff}#studio .farmGrid .edge>small{background:none}
#studio .farmGrid .soil+.side{grid-column:3}
`
// The whole farm on one page: both halves as they lie on the ground, the chosen
// bed's one job, and the fences round them.
export function farmPage({s,plots,slot,seed,now,scope,online,button}:Input){
 const soil=farmSoil(s,plots),half=farmHalf(false).includes(slot)?0:1,east=half===1
 const slots=farmHalf(east).filter(i=>soil[i]),ripe=(k:number)=>farmHalf(k===1).some(i=>soil[i]&&stage(soil[i]!,now)===3)
 const nav='<nav aria-label="농장">'+farmFields.map(({name},k)=>button('area'+k,name+(ripe(k)?' ✓':''),k===half)).join('')+'</nav>'
 const color=['#c1eded','#fce6c9','#fce6c9','#ffde72']
 const spot=(i:number)=>{
  const p=soil[i]!,n=stage(p,now),label=n>=0?crops[p.crop]!:p.dug?'흙':'잔디'
  return '<button data-job="cell'+i+'" aria-pressed="'+(i===slot)+'" aria-label="'+(slots.indexOf(i)+1)+'번 '+label+'" style="background:'+(n>=0?color[n]:p.dug?'#f1c793':'#deecb6')+'">'+label+'</button>'
 }
 const fenced=!east||eastOpen(s),rail=(j:number)=>{
  const i=half*13+j,set=!!s.meadow?.rails.includes(i)
  return '<button data-job="rail'+i+'" aria-pressed="'+set+'" aria-label="울타리 '+(j+1)+'번 '+(set?'걷기':'놓기')+'">'+(set?j>=7?'┃':'━':'＋')+'</button>'
 }
 const edge=(...parts:string[])=>fenced?'<div class="edge">'+parts.join('')+'</div>':'',side=(from:number)=>'<div class="side">'+(fenced?[0,1,2].map(r=>rail(from+r)).join(''):'')+'</div>'
 const grid='<section class="farmGrid" style="--cols:'+(east?4:5)+'">'+edge(rail(0),'<small>입구</small>',rail(1),rail(2))+
  side(7)+'<div class="soil">'+slots.map(spot).join('')+'</div>'+side(10)+edge(...[3,4,5,6].map(rail))+'</section>'
 const p=soil[slot]??soil[0]!,n=stage(p,now),free=isShared(slot),left=Math.ceil(((duration[p.crop]??0)+p.watered-now)/1000)
 const units=(i:number)=>free?'무료':s.seeds?.[i]?s.seeds[i]+'개':seedPrices[i]+'마일'
 const cannot=!free&&!s.seeds?.[seed]&&s.miles<seedPrices[seed]!||free&&scope==='shared'&&seed===rice
 const work=free&&scope==='unavailable'?'<small>친구와 이어지면 돌볼 수 있어.</small>':
  n<0?p.dug?button('plant'+slot,crops[seed]+' 심기',cannot)+(slot>=12?' '+button('undo','잔디로 되돌리기'):''):button('dig'+slot,'밭 일구기'):
  n===0?s.can?button('water'+slot,'물 주기'):button('tab3','물뿌리개 사러 가기'):n===3?button('harvest'+slot,produceName(p.crop)+' 수확 +20'):left+'초 후 수확'
 const more=east&&!eastOpen(s)?'<div><span><b>내 밭 12칸 넓히기</b><br><small>'+expansionCost+'마일'+(s.miles<expansionCost?' · '+(expansionCost-s.miles)+'마일 부족':'')+'</small></span>'+button('expandFarm','착공',s.miles<expansionCost)+'</div>':''
 return '<style>'+css+'</style>'+nav+'<p>'+(east?'앞줄 네 칸은 '+(scope==='private'?'씨앗이 무료야.':'친구와 함께 돌보는 밭이야. 씨앗은 무료!'):online?'나만 돌보는 밭이야.':'빈 밭에 서면 바로 씨앗을 심을 수 있어.')+' 가장자리의 ＋는 울타리 자리야.</p>'+
  grid+'<div class="seeds">'+crops.map((name,i)=>button('seed'+i,(seed===i?'✓ ':'')+name+' '+units(i))).join('')+'</div>'+
  '<div><b>'+(slots.indexOf(slot)+1)+'번</b><span>'+work+'</span></div>'+more
}
