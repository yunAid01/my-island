import {shopRow} from '../workshop/shop-row.ts'
import {fruitPhoto} from '../trees/fruit-photo.ts'
import {fruitWorth} from '../../world/shops/provisions.ts'
import {fruitTrees,orchardStart,orchardCost,treeStage} from '../../world/farming/orchard.ts'
import type {Settlement} from '../../world/land/settlement.ts'

const button=(action:string,label:string,disabled=false)=>
 '<button data-job="orchard-'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
export function remaining(ms:number){
 const seconds=Math.max(0,Math.ceil(ms/1000))
 if(seconds===3600)return '1시간'
 if(seconds>0&&seconds%60===0)return seconds/60+'분'
 return (seconds>=60?Math.floor(seconds/60)+'분 ':'')+seconds%60+'초'
}
/** What was picked and kept, sold here like the crops above it. */
export function fruitSale(s:Settlement){
 const worth=fruitWorth(s)
 if(!worth)return '<div><span>과일 팔기<br><small>나무에서 딴 과일이 있으면 여기서 팔 수 있어.</small></span></div>'
 return '<div><b>딴 과일</b>'+button('sellall','모두 팔기 +'+worth.toLocaleString('ko')+'마일')+'</div>'+
  fruitTrees.map((fruit,i)=>s.fruit?.[i]?shopRow({picture:fruitPhoto(i)},fruit.name+' × '+s.fruit[i],button('sell'+i,'판매 +'+fruit.sale)):'').join('')
}
export function treeSale(s:Settlement){
 return '<div id="orchard-seeds"><b>과수원 씨앗</b>'+button('open','과수원 보기')+'</div>'+
  fruitTrees.map((fruit,i)=>shopRow({picture:fruitPhoto(i)},fruit.name+' 씨앗 × '+(s.orchard?.seeds[i]??0)+
   '<br><small>'+fruit.minutes+'분마다 판매 +'+fruit.sale+'마일</small>',
   button('buy'+i,fruit.price+'마일 구매',s.miles<fruit.price))).join('')
}
export function orchardPage(s:Settlement,kind:number,now:number,common=false){
 const orchard=s.orchard
 if(common&&!orchard)return '<p>함께 과수원을 불러오는 중이야. 잠시 뒤에 다시 열어 봐.</p>'
 if(!orchard)return '<p>과수원 여섯 자리에 사과, 귤, 복숭아, 배, 체리, 감, 레몬, 자두나무를 심어 봐. 한 번 심으면 열매가 계속 열려.</p>'+
  button('create','내 과수원 만들기 · 무료')+' '+button('shop','씨앗 사러 가기')
 const count=orchard.trees.length
 const upgrade=common?'<p>친구 모두의 과수원이야. 누구나 심고 딸 수 있고, 딴 사람이 열매를 가져가.</p>':count===orchardStart?
  '<div><span>북쪽 6칸 잠김<br><small>'+(s.miles<orchardCost?(orchardCost-s.miles)+'마일 부족':'6칸 → 12칸')+'</small></span>'+
  button('expand',orchardCost+'마일로 확장',s.miles<orchardCost)+'</div>':
  '<div>남쪽 1~6번 · 북쪽 7~12번 <small>확장 완료</small></div>'
 return '<div><b>'+(common?'함께 ':'')+'과수원 '+orchard.trees.filter(Boolean).length+'/'+count+'</b>'+button('visit','찾아가기')+button('shop','씨앗 사기')+'</div>'+
  upgrade+'<p>씨앗을 고르고 심을 자리를 눌러 봐.</p>'+
  '<div class="seeds">'+fruitTrees.map((fruit,i)=>button('seed'+i,(kind===i?'✓ ':'')+fruit.name+' '+orchard.seeds[i])).join('')+'</div>'+
  orchard.trees.map((tree,i)=>{
   const start='<div><span>'+(i+1)+'번 · '
   if(!tree)return start+'빈 자리</span>'+button('plant'+i,fruitTrees[kind]!.name+' 심기',!orchard.seeds[kind])+'</div>'
   const state=treeStage(tree,now),fruit=fruitTrees[tree.kind]!
   const label=state==='stump'?'다시 자라는 중':state==='sprout'?'새싹':state==='tree'?'열매 익는 중':'수확 가능'
   const time=state==='ripe'?'':' · '+remaining(tree.ready-now)
   return start+fruit.name+'나무<br><small>'+label+time+'</small></span>'+
    (state==='ripe'?'<span>'+button('store'+i,'가방에 담기')+button('pick'+i,'판매 +'+fruit.sale)+'</span>':'')+
    (state==='tree'||state==='ripe'?button('chop'+i,'벌목',!s.axe):'')+'</div>'
  }).join('')+'<small>도끼로 벤 나무는 1시간 뒤에 다시 자라.</small>'
}
