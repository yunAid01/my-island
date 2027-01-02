import {fruitTrees} from '../../world/shops/provisions.ts'
import {memberWorld} from '../../world/homes/house-lots.ts'
import {localLavaDraft} from '../../world/fishing/lava-fishing.ts'
import {ownsRod,rodSpec} from '../../world/fishing/gear/fishing-rods.ts'
import {islandNow} from '../../island-time.ts'
import {isleBaitRows} from '../fishing/market/isle-bait-row.ts'
import {shopRow,cropPhotos} from './shop-row.ts'
import {logBook} from '../../world/nature/forage.ts'
import {availability,recipes} from '../../world/forge/workbench.ts'
import {lawnLimit,sharedLand} from '../../world/farming/shared-lawn.ts'
import {bedRoom,onIslet} from '../../world/farming/home-beds.ts'
import {findFree,connectedField,fieldDirections,fieldExpansionCost,freeExpansionPlan,type FieldDirection,type Point} from '../../world/farming/free-farm.ts'
import {fixedFieldScope} from '../../world/farming/field-access.ts'
import {guestStorage} from '../online/island-storage.ts'
import {seedShop} from '../farming/meadow.ts'
import {farmPage} from '../farming/farm-page.ts'
import {seedPrices} from '../../world/farming/meadow.ts'
import {orchardPage,fruitSale,treeSale} from '../farming/orchard-page.ts'
import {houseSizes} from '../../world/homes/house-plan.ts'
import {stores} from '../../world/shops/port-shops.ts'
import {ids,names} from '../../world/land/terrain.ts'
import {colors} from '../shops/port-stall.ts'
import {drawCrest} from '../land/island-crest.ts'
import {crops,duration,prices,produceName,rice,stage,upgradeCost} from '../../world/land/settlement.ts'
import type {Host,WorkshopState,CloseUp} from './contracts.ts'
export const button=(id:string,label:string,disabled=false)=>`<button data-job="${id}" ${disabled?'disabled':''}>${label}</button>`
export const tabs=['텃밭','벌목','건축','마일 상점']
export const bench=5
export const grovePage=7
export const freePage=8
type PanelInput={
  ctx:Pick<Host,'onHome'|'active'|'region'|'variant'|'garden'|'profile'|'upgradeRemaining'>,
  panel:HTMLDialogElement,s:WorkshopState,owners:readonly string[],
  page:number,seed:number,slot:number,treeKind:number,temporary:boolean,
  freeCell:Point|undefined,plots:WorkshopState['plots'],farmTime:()=>number,
  freeObstacle:(x:number,z:number)=>boolean,
  awayTree:(range:number)=>CloseUp|undefined
}
export function renderWorkshopPanel(input:PanelInput){
 const {ctx,panel,s,owners,page,seed,slot,treeKind,temporary,freeCell,plots,farmTime,freeObstacle,awayTree}=input
 const online=!!ctx.profile||guestStorage()
 const sharedLink=ctx.onHome()&&ctx.garden?button('area1','함께 밭 보기'):''
 const personalHint=online?'<p><b>개인 저장 농지</b> · 각자 저장되며 친구와 상태를 공유하지 않아요. 꾸익섬 밭은 친구 모두가 함께 돌봐요. '+sharedLink+'</p>':''
 function freeContent(){
  const p=freeCell&&findFree(s,ctx.region(),ctx.variant(),freeCell)
  if(!p)return '<p>이 자리에는 밭이 없어요. 삽을 들고 빈 땅 앞에서 F를 누르면 밭을 만들 수 있어요!</p>'
  const phase=stage(p,farmTime())
  const choices=crops.map((name,i)=>button('freeseed'+i,(seed===i?'✓ ':'')+name+' '+(s.seeds?.[i]?s.seeds[i]+'개':seedPrices[i]+'마일'))).join('')
  const action=p.crop<0?button('freeplant',produceName(seed)+' 심기',!s.seeds?.[seed]&&s.miles<seedPrices[seed]!)+button('freerestore','빈 밭을 잔디로 되돌리기'):
   phase===0?button('freewater','물 주기',!s.can):phase===3?button('freeharvest',produceName(p.crop)+' 수확'):
    '<p>자라는 중 · '+Math.max(0,Math.ceil((p.watered+duration[p.crop]!-farmTime())/1000))+'초</p>'
  const room=bedRoom(s.freePlots,p.region,p.seed,p),own=p.region==='home'&&onIslet(p),common=!!ctx.garden?.wide&&sharedLand(p.region,p)
  const connected=connectedField(s,p.region,p.seed,p).length
  const expansions=(Object.keys(fieldDirections) as FieldDirection[]).map(dir=>{
   const plan=freeExpansionPlan(s,p.region,p.seed,p,dir,freeObstacle)
   return button('freeexpand-'+dir,fieldDirections[dir].label+(plan?' +'+plan.cells.length+'칸<br>'+plan.cost+'마일':'<br>확장 불가'),!plan)
  }).join('')
  if(common)return '<p><b>함께 밭</b> · 꾸익섬 잔디 '+(s.freePlots??[]).filter(q=>sharedLand(q.region,q)).length+'/'+lawnLimit+'칸</p><p>친구 모두가 심고 물 주고 거둘 수 있어요. 거둔 사람이 작물을 가져가요.</p><div class="seeds">'+choices+'</div><div>'+action+'</div><small>없는 씨앗은 심을 때 바로 사요. 작물을 심은 밭은 수확한 다음에만 잔디로 돌아가요.</small>'
  return '<p><b>내 텃밭</b> · '+names[ids.indexOf(p.region)]+'<br>이어진 농지 '+connected+'칸 · '+(own?'내 섬':'이 섬')+' '+room.used+'/'+room.most+'칸</p>'+
   (own?online?'<p>친구들도 볼 수 있지만, 돌보고 거두는 건 나만 할 수 있어요.</p>':'':personalHint)+'<div class="seeds">'+choices+'</div><div>'+action+'</div>'+
   '<section class="widen"><h3>텃밭 확장하기</h3><p>밭의 바깥쪽 줄을 통째로 넓혀요. 기존 작물은 그대로 자라요. 한 칸 '+fieldExpansionCost+'마일.</p><div class="seeds">'+expansions+'</div><small>길·물·경사·다른 물건·한도·마일 부족 때문에 확장하지 못할 수 있어요.</small></section>'+
   '<small>없는 씨앗은 심을 때 바로 사요. 작물을 심은 밭은 수확한 다음에만 잔디로 돌아가요.</small>'
 }
 function content(){
  if(page===freePage)return freeContent()
  if(page===grovePage)return orchardPage(s,treeKind,ctx.garden?.wide?farmTime():islandNow(),!!ctx.garden?.wide)
  if(page===bench)return '<p><b>제작대</b> · 목재와 마일로 도구를 만들어요.<br>강화한 검과 창은 야외 공격력 +1, 던전에서는 기본 공격력이에요.</p>'+
   recipes.map(plan=>{
    const reason=availability(s,plan)
    return '<div><span>'+plan.name+'<br><small>목재 '+plan.wood+'개 · '+plan.miles+'마일</small></span>'+
     button('craft-'+plan.id,reason||'만들기',!!reason)+'</div>'
   }).join('')+
   '<small role="status">첫 목재는 리스항구의 첫 항해 꾸러미에서 얻을 수 있어요.</small>'
  if(page===0)return farmPage({s,plots,slot,seed,now:farmTime(),scope:fixedFieldScope(0,online,!!ctx.garden),online,common:!!ctx.garden?.wide,button})
  if(page===1){
   if(!ctx.onHome()){
    const log=logBook.find(p=>p.id===ctx.region())!
    const tree=awayTree(Infinity)
    return '<p><b>'+names[ids.indexOf(ctx.region())]+' 숲 · '+log.name+'</b></p>'+
     '<p>한 그루에서 목재 3개, '+log.name+' 1개와 30마일을 얻어. 한 시간 뒤에 다시 자라.</p>'+
     '<p>가방의 채집 바구니에서 본섬 들꽃과 원목을 조합해 소품을 만들어 봐.</p>'+
     (!s.axe?button('away-axe',prices.axe+'마일로 도끼 구입',s.miles<prices.axe):
      tree?button('away-chop','가까운 나무로 걸어가서 베기'):'숲의 나무들이 다시 자라고 있어.')
   }
   return '<div><span>과수원<br><small>'+fruitTrees.map(f=>f.name).join(' · ')+'</small></span>'+button('orchard-open',ctx.garden?.wide?'함께 과수원':s.orchard?'내 과수원':'과수원 만들기')+'</div>'+
    '<p>섬에 서 있는 나무는 모두 벨 수 있어. 한 그루에서 목재 3개와 30마일을 얻고, 그루터기는 1시간 뒤 다시 나무로 자라. 과일나무는 베지 않고 열매만 딸 수도 있어!</p>'+
    (!s.axe?button('tab3','도끼 사러 가기'):awayTree(Infinity)?button('away-chop','가까운 나무로 걸어가서 베기'):'나무들이 다시 자라고 있어.')
  }
  if(page===2)return '<p class="buildTools">'+button('decor','마을 꾸미기')+' '+button('yard','내 집 꾸미기')+' '+button('bench','제작대')+'</p><p>집 앞에서 들어가면 방을 꾸밀 수 있어. 증축할 때마다 방이 넓어지고 새 가구가 생겨!</p>'+
   owners.map((owner,j)=>{
    if(memberWorld()&&j!==ctx.active())return ''
    const level=s.levels[j]!,cost=upgradeCost(level),done=level===3,pending=ctx.upgradeRemaining?.(j)
    const current=houseSizes[level]!,next=houseSizes[level+1]
    const need=[s.wood<cost.wood?'목재 '+(cost.wood-s.wood)+'개':'',s.miles<cost.miles?(cost.miles-s.miles)+'마일':''].filter(Boolean)
    const size=current.width+' × '+current.depth+(next?' → '+next.width+' × '+next.depth+' · '+next.area+' 추가':' · 최대 확장')
    const budget=pending!==undefined?'공사 중 · '+Math.ceil(pending/60000)+'분 남음':done?'완공':'목재 '+cost.wood+'개 · '+cost.miles+'마일'+(need.length?'<br><em>'+need.join(' · ')+' 부족</em>':'')
    return '<div class="buildCard"><span><b>'+owner+' · '+level+'단계'+'</b><br>'+size+'<br><small>'+budget+'</small></span><span>'+
     button('visit'+j,'집 보기')+
     (done?'':button('upgrade'+j,pending!==undefined?'공사 중':'증축',!!need.length||pending!==undefined))+'</span></div>'
   }).join('')
  return '<p>잡은 물고기는 판매할 때 마일리지 지급<br>누적 낚시 '+s.caught+'회 · 수확 '+s.harvested+'회</p>'+
   shopRow('worm','지렁이 × '+s.worms,button('bait0','5마일 구매',s.miles<5))+
   (['axe','can'] as const).map((tool,i)=>shopRow(tool,i?'물뿌리개':'도끼',button(tool+'0',s[tool]?'보유 중':prices[tool]+'마일 구매',s[tool]||s.miles<prices[tool]))).join('')+
   crops.map((_,i)=>shopRow(cropPhotos[i]!,produceName(i)+' × '+(s.stock[i]??0),button('sell'+i,'판매 +'+prices.sale[i],!s.stock[i]))).join('')+
   fruitSale(s)+seedShop(s,button)+treeSale(s)
 }
 function portPage(){
  const id=ctx.region(),item=stores[id],owned=s.badges.includes(id)
  const supplies=[item.wood?'목재 '+item.wood+'개':'',item.worms?'지렁이 '+item.worms+'마리':''].filter(Boolean).join(' · ')
  panel.innerHTML='<section><b>'+item.name+'</b>'+button('close','닫기')+'</section>'+
   '<div class="portTitle"><canvas width="600" height="600"></canvas><span>'+(id==='home'?'리스항구':names[ids.indexOf(id)]+' 항구')+'<br><strong>'+s.miles+' 마일</strong></span></div>'+
   '<article><div><span>'+item.gift+' 배지<br><small>이 섬 한정 · 한 번만 구매</small></span>'+button('gift',owned?'수집 완료':item.price+'마일 구매',owned||s.miles<item.price)+'</div>'+
   '<div><span>지렁이 한 마리<br><small>가방에 '+s.worms+'마리</small></span>'+button('bait','5마일 구매',s.miles<5)+'</div>'+isleBaitRows(s,id,button)+
   '<div><span>'+item.pack+'<br><small>'+supplies+'</small></span>'+button('supply',item.cost+'마일 구매',s.miles<item.cost)+'</div>'+
   '<div><span>'+crops[item.crop]+' 매입<br><small>보유 '+s.stock[item.crop]+'개 · 한 개씩 판매</small></span>'+button('sell','+'+item.offer+'마일 판매',!s.stock[item.crop])+'</div></article><div data-seeds></div>'+
   (id==='lava'&&!ctx.profile&&localLavaDraft()?'<article><div><span>흑요석 내열 낚싯대<br><small>용암 물길 전용 · 불씨 대장간 한정</small></span>'+button('lava-rod',ownsRod(s,'lava')?'장착':'650마일 구매 · 장착',s.rodRack?.equipped==='lava'||!ownsRod(s,'lava')&&s.miles<rodSpec('lava').cost)+'</div></article>':'')+
   '<small>항구 배지 '+s.badges.length+' / '+ids.length+' · 목재 '+s.wood+'개 · 지렁이 '+s.worms+'마리</small>'+
   (temporary?'<p>이번 접속 동안만 저장돼요</p>':'')
  panel.querySelector<HTMLElement>('.portTitle')!.style.background='#'+colors[id].toString(16).padStart(6,'0')
  drawCrest(panel.querySelector('canvas')!.getContext('2d')!,id)
 }
 return {content,portPage}
}
