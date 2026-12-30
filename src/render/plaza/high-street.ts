import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {walkingHosts} from '../residents/botta/botta.ts'
import {visitShop} from '../people/shop-crew.ts'
import {bottaHomes} from '../../world/botta-village.ts'
import {atStore,duty,order,price,shops} from '../../world/plaza/high-street.ts'
import {buyDecor,decorShop} from '../../world/plaza/village-decor.ts'
import {furnitureThemes} from '../../world/homes/theme-furniture.ts'
import {islandStart} from '../../world/furniture/furniture-sets.ts'
import {furnishings,buyFurniture,furnitureAvailable} from '../../world/furniture/furniture.ts'
import {furnitureRecommendations,furnitureShopDay} from '../../world/furniture/furniture-recommendations.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Friendship} from '../../world/residents/dialogue/conversation.ts'
import {furnitureModel} from '../furniture/furniture.ts'
import {furniturePhoto,propPhoto} from '../icons/prop-photo.ts'
import {yardProp} from '../homes/yard-props.ts'
import {group,box,shape,batch} from '../pets/toys.ts'
import {span,rise} from '../../world/harbor/harbor.ts'
import {snackModel} from './snack-model.ts'
import {previewStage} from '../draw/preview-stage.ts'
import {retailMerchandise,retailPriceSign} from '../shops/retail-merchandise.ts'
import {joiner,slope} from '../parts/house-kit.ts'
import {sofaRoof} from '../furniture/furniture-roof.ts'
import {litGlass} from '../parts/window-glow.ts'
import {retailShelf,priceTag} from '../shops/retail-display.ts'
import {cafeEnclosure} from '../homes/cafe-enclosure.ts'

const wood=0x84442e,cream=0xffedc7
const lampGlass=new T.CylinderGeometry(1,1,1,16)
export function storefront(home:T.Scene,i:0|1){
 const site=shops[i],w=i?2.75:1.95,ink=i?0x326c60:0x904035
 const root=group(home,site.x/span,0,site.z/span)
 root.scale.set(1/span,1/rise,1/span)
 root.name=site.id
 const building=group(root),k=joiner(41+i)
 const roof=[0xd9734c,0xc8643f,0xe5875e],stone=i?0xa9a18f:0xc48a68,plaster=i?0xe9dfc2:0xffe9c4
 k.stones(stone,0,0,-.05,w*2+.18,.26,3.06,2,.42,0x5d4a42)
 // Back wall of dark boards, half-height sides and a proper post frame.
 k.within(0,0,-1.32,{},()=>k.boards(ink,.24,2.72,w,.13,.3,0x3c2a26))
 for(const s of [-1,1]){
  if(i)k.within(w*s,0,-.42,{},()=>{k.box(plaster,0,1.55,-.35,.17,2.6,1.1);k.box(wood,0,1.33,.25,.26,.1,2.35);for(let j=0;j<6;j++)k.box(i?0x7d5b43:0xa45a3a,s*.02,.78,-.72+j*.38,.2,1.02,.35,undefined,.08)})
  for(const z of [-1.3,.8])k.box(wood,w*s,1.6,z,.2,2.82,.2)
  // Curved-looking knee braces, two short sticks each.
  k.box(wood,(w-.2)*s,2.62,.8,.1,.5,.1,{rz:s*.62});k.box(wood,w*s,2.64,.52,.1,.5,.1,{rx:.62})
  // Iron arm and glass lantern.
  const x=(w-.43)*s
  k.box(0x4a3b36,x,2.72,.96,.035,.035,.32);k.box(0x4a3b36,x,2.58,1.08,.02,.26,.02)
  k.cone(0x4a3b36,x,2.42,1.08,.13,.13);k.pole(0x4a3b36,x,2.13,1.08,.085,.04)
  litGlass(shape(building,lampGlass,0xffcb55,x,2.25,1.08,.085,.2,.085),0xffcb55,.12,1.3)
 }
 if(!i)cafeEnclosure(k,root,w)
 k.box(wood,0,2.86,.8,w*2+.5,.17,.2);k.box(wood,0,2.86,-1.3,w*2+.5,.17,.2)
 if(i)sofaRoof(k,building,w)
 else k.within(0,0,-.36,{},()=>k.gable({line:slope(1.42,1.3,5,.3),y:2.93,half:w+.42,fill:plaster,wall:w+.04,trim:wood,colors:roof,tile:'round',step:.34,turn:true}))
 k.valance(i?[0x2f6d60,0xf5e6c3]:[0xf29660,cream],0,2.8,.93,w*2+.3,i?15:11,.24)
 if(i){
  // Planks seasoning outside.
  for(let j=0;j<5;j++)k.box([0xd9a566,0xc58d50,0xe3b87c][j%3]!,w+.2+.045*j,1.05+.06*(j%2),-.95+.28*j,.05,2.1-.12*j,.22,{rz:.1})
 }else{
  // The stack is a stout coffee cup; its steam is real chimney smoke height.
  k.stones(0xb9694b,w*.55,3.5,-.75,.5,.72,.5,4,.24,0x5d3a30)
  const cup=new T.LatheGeometry([[0,0],[.2,0],[.33,.16],[.37,.46],[.33,.46],[.3,.2],[0,.36]].map(([r,h])=>new T.Vector2(r!,h!)),16)
  k.put(cup,cream,w*.55,4.22,-.75);cup.dispose()
  const ear=new T.TorusGeometry(.13,.04,6,14);k.put(ear,cream,w*.55+.4,4.47,-.75);ear.dispose()
  k.pole(0x6d3f2b,w*.55,4.6,-.75,.31,.03);k.pole(0xc8643f,w*.55,4.38,-.75,.345,.07)
  // Round attic window and the morning's delivery.
  k.within(-w*.42,3.5,.16,{},()=>{k.gable({line:slope(.52,.42,3,.2),y:.5,half:.46,fill:plaster,wall:.36,trim:wood,colors:roof,tile:'round',step:.22});k.box(plaster,0,.24,-.1,.84,.56,.92);const r=new T.TorusGeometry(.2,.045,6,18);k.put(r,wood,0,.32,.37);r.dispose()})
  litGlass(shape(building,lampGlass,0xffd98a,-w*.42,3.82,.52,.19,.03,.19),0xffd98a).rotation.x=Math.PI/2
  k.barrel(0xb5794a,0x6b5a50,-w-.12,1.32,.56);k.pot(0xf0e0c0,0x4d9450,0xff9a7a,w+.14,1.3,1.1)
  k.ball(0xd9bd8c,-w-.1,.66,1.32,.17,.14,.15)
 }
 const shelf=retailShelf(building,w*1.92,[.56,1.38,2.20],.51);shelf.position.z=-1.063
 for(const level of [.56,1.38,2.20])for(const x of [-w*.58,0,w*.58])priceTag(shelf,x,level-.025,.32)
 if(i){
  for(let j=0;j<7;j++){
   box(building,j%2?0xd49055:0xca7a49,(j-3)*.77,.255,0,.756,.067,3.02)
   box(building,0xbc733e,(j-3)*.77,.289,1.39,.714,.043,.07)
  }
  for(const [j,index] of [0,1,2].entries()){
   const model=furnitureModel(root,index)
   model.position.set((j-1)*1.62,.302,.55)
   model.scale.setScalar(.73)
   model.rotation.y=(1-j)*.35
  }
 }else{
  // Behind each pane is a display ledge, never a street-facing open counter.
  for(const side of [-1,1]){
   box(building,wood,side*1.22,.553,.40,1.12,.90,.38)
   box(building,cream,side*1.22,1.04,.40,1.24,.105,.46)
   const item=snackModel(side>0?'tea':'cookie')
   item.root.scale.setScalar(1.24);item.root.position.set(side*1.22,1.24,.40)
   if(side<0)item.root.rotation.x=-Math.PI/2
   item.update(.2);root.add(item.root)
  }
 }
 if(!i)for(const side of [-1,1]){k.box(wood,side*1.2,3.17,1.2,.07,.68,.06);k.box(wood,side*1.2,2.9,1.05,.07,.07,.36)}
 building.add(k.bake('shop-paint-'+i))
 batch(building,true)
 const kind=i?'furniture':'cafe'
 root.add(retailMerchandise(kind,w))
 const tag=retailPriceSign(kind)
 if(i)tag.position.set(0,.18,1.65)
 else{tag.scale.setScalar(.55);tag.position.set(-1.22,.83,1.015)}
 root.add(tag)
 const canvas=document.createElement('canvas')
 canvas.width=600;canvas.height=144
 const c=canvas.getContext('2d')!
 c.fillStyle='#ffedc7';c.beginPath();c.roundRect(5,5,590,134,53);c.fill()
 c.strokeStyle='#bb804d';c.lineWidth=7;c.stroke()
 c.fillStyle=i?'#22594f':'#8c3926';c.font='bold 81px Jua,sans-serif';c.textAlign='center';c.fillText(site.name,300,99)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(3.05,.73),new T.MeshBasicMaterial({map,transparent:true}))
 sign.position.set(0,i?3.3:3.17,i?1.46:1.27);root.add(sign)
 return root
}

function displayCase(){
 const stage=previewStage(400,226)
 const scene=new T.Scene(),spot=new T.DirectionalLight(0xfff9e8,2.3)
 spot.position.set(3,6,4)
 scene.add(spot,new T.HemisphereLight(0xfffaff,0xffc78c,2.1))
 const lens=new T.OrthographicCamera(-2.28,2.28,1.29,-1.29,.1,24)
 lens.position.set(0,2.15,6)
 lens.lookAt(0,0,0)
 const plate=shape(scene,new T.CylinderGeometry(1.34,1.26,.12,48),0xdca26a,0,-.766,0)
 plate.receiveShadow=true
 const samples=new Map<string,T.Group>()
 let item:T.Group|undefined
 function select(indoor:boolean,index:number){
  if(item)item.visible=false
  const key=indoor+'-'+index
  item=samples.get(key)
  if(!item){
   item=group(scene)
   const model=indoor?furnitureModel(item,index):yardProp(decorShop[index]!.kind)
   item.add(model)
   const bounds=new T.Box3().setFromObject(model,true),size=bounds.getSize(new T.Vector3())
   const center=bounds.getCenter(new T.Vector3())
   model.position.sub(center);model.position.y+=size.y/2
   item.scale.setScalar(Math.min(1.63/size.y,2.35/Math.max(size.x,size.z)))
   item.position.y=-.702
   samples.set(key,item)
  }
  item.visible=true
  item.rotation.y=-.42
  stage.render(scene,lens)
 }
 return {select,mount:(host:HTMLElement)=>stage.mount(host),turn:()=>{if(item)item.rotation.y+=Math.PI/2;stage.render(scene,lens)}}
}
const uses=['앉아 기대기','화분에 물 주기','조명 켜기','걸터앉기','물고기 밥 주기','음악 듣기','컴퓨터 사용하기','피아노 연주하기','누워서 자기','앉아 쉬기','직접 만든 간식 먹기','수확물 맡기기','옷 갈아입기','러그 뒤집기','커튼 여닫기','과일 꺼내 먹기','작물로 간식 만들기','물 틀기','방송 보기','눈 내리기','오르골 감기','앉아서 운동하기','달리기','덤벨 구경하기','통통 튕기기','책 구경하기','기대어 앉기','불 켜기','몸 담그기','물 틀기','수건 고르기','문 여닫기','빵 굽기','간식 구경하기','빙글 앉기','마주 앉기','불 쬐기']
type Service={chapters:()=>number,stock:()=>Settlement,locked:()=>boolean,save:()=>boolean,meet:Friendship,snack:(kind:'tea'|'cookie')=>void,reset:()=>void,decorate:()=>void,enter:(shop:'cafe'|'furniture')=>void}
export function highStreet(home:T.Scene,ctx:Service){
 const cafe=storefront(home,0)
 storefront(home,1)
 const panel=document.createElement('dialog')
 panel.id='highStreet'
 panel.innerHTML=`<style>
 #highStreet{background:#fff7e2;color:#5e3828;border:4px solid #fffdef;border-radius:27px;box-shadow:0 6px #ce9d5b;max-height:89dvh;width:min(450px,92vw);padding:15px;word-break:keep-all}
 #highStreet header{position:static;background:none;box-shadow:none;padding:0;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
 #highStreet select{max-width:64%;font:inherit;font-size:15px;font-weight:bold;color:#1e604f;border:1px solid #c9ceb2;background:#fffdf1;border-radius:10px;padding:8px}
 #highStreet .tip{font-size:14px;text-align:center;margin:4px;color:#22705a;font-weight:bold}
 #highStreet strong{font-size:20px}
 #highStreet p{font-size:15px;line-height:1.55;margin:8px 0}
 #highStreet button{background:#e7d9b4;color:#5e3828;font-size:14px;padding:10px;box-shadow:none;border-radius:13px}
 #highStreet button[aria-pressed=true],#highStreet .buy{color:white;background:#216c59}
 #highStreet .photoShelf{display:flex;gap:4px;overflow-x:auto;overscroll-behavior-x:contain;padding:9px 8px;margin:4px 0;scrollbar-width:thin;background:#fffdf4;border-radius:44px;position:relative}
 #highStreet .photoShelf button{flex:0 0 66px;width:66px;height:66px;min-height:0;padding:5px;border-radius:50%;background:none;box-shadow:none}
 #highStreet .photoShelf svg{width:100%;height:100%;display:block}
 #highStreet .photoShelf button:hover{background:#fff0c4}
 #highStreet .photoShelf button[aria-pressed=true]{background:#ffd66b}
 #highStreet .kinds{gap:4px;margin:4px 0 0}#highStreet .kinds button{font-size:13px;padding:7px 10px;min-height:36px;border-radius:12px}#highStreet .kinds button[aria-pressed=true]{background:#f0a23a}
 #highStreet .row{display:flex;gap:6px;align-items:center;justify-content:center;margin:7px 0;flex-wrap:wrap}
 #highStreet .todayShelf{background:#f3e8cc;border:1px solid #d5bb87;border-radius:14px;padding:8px;margin:7px 0}
 #highStreet .todayShelf h3{font-size:14px;margin:0 0 5px;color:#5e3828}
 #highStreet .todayShelf p{font-size:12px;margin:4px 0;color:#6b553c}
 #highStreet .todayItems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
 #highStreet .todayItems button{min-height:44px;padding:5px 4px;font-size:12px;background:#fff9ed;line-height:1.3;overflow-wrap:anywhere}
 #highStreet .todayItems button small{display:block;font-size:11px}
 #highStreet canvas{width:100%;height:min(24vh,180px);object-fit:contain;display:block;background:radial-gradient(#fff8cf,#efdbbb);border-radius:18px}
 @media(min-width:551px) and (max-height:780px){
  #highStreet .todayItems{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(100px,1fr);overflow-x:auto;scrollbar-width:thin}
  #highStreet canvas{height:min(20vh,144px)}
 }
 #highStreet output{display:block;text-align:center;line-height:1.6;color:#8e4428;font-weight:bold;font-size:14px}
 #highStreet.coffee{margin:auto auto max(5vh,16px)}
 </style><header><strong></strong><span class="balance"></span><button type="button">닫기</button></header><p class="keeper" style="color:#267767;font-weight:700"></p><div class="shelves"></div><output aria-live="polite"></output>`
 document.body.append(panel)
 const heading=panel.querySelector('strong')!,body=panel.querySelector<HTMLDivElement>('.shelves')!,status=panel.querySelector('output')!
 panel.querySelector('button')!.onclick=()=>panel.close()
 panel.onclose=ctx.reset
 let hosts:ReturnType<typeof walkingHosts>|undefined,preview:ReturnType<typeof displayCase>|undefined
 let today=-1,recommendationDay=NaN,selectedFurniture=0
 let lastPurchase:{inside:boolean,index:number,at:number}|undefined
 function tick(t:number,near:boolean){
  if(panel.open&&recommendationDay!==furnitureShopDay(islandNow())){
   const display=body.querySelector<HTMLElement>('.todayItems')
   if(display)fillRecommendations(display,selectedFurniture)
   else recommendationDay=furnitureShopDay(islandNow())
  }
  if(!near){if(hosts)for(const h of hosts)h.root.visible=false;return}
  if(!hosts){
   const parent=new T.Scene();cafe.add(parent)
   hosts=walkingHosts(parent)
  }
  today=duty(islandNow())
  hosts.forEach(({root,body},i)=>{
   root.visible=i===today
   if(!root.visible)return
   root.position.set(0,.22,.03)
   body.rotation.y=.17*Math.sin(t*1.34)
   body.rotation.z=.026*Math.cos(t*2.87)
  })
 }
 const balance=()=>{panel.querySelector('.balance')!.textContent=ctx.stock().miles.toLocaleString('ko-KR')+'마일'}
 function row(){
  const div=document.createElement('div');div.className='row';body.append(div);return div
 }
 function button(parent:HTMLElement,text:string,run:()=>void){
  const b=document.createElement('button')
  b.type='button';b.textContent=text;b.onclick=run;parent.append(b);return b
 }
 function fillRecommendations(display:HTMLElement,selected:number){
  const now=islandNow()
  recommendationDay=furnitureShopDay(now)
  display.replaceChildren()
  for(const index of furnitureRecommendations(now)){
   const item=furnishings[index]!
   const pick=button(display,item.name,()=>{status.textContent='';catalog(true,index)})
   pick.dataset.recommended=String(index)
   const tag=document.createElement('small')
   tag.textContent=item.price+'마일'
   pick.append(tag)
   pick.setAttribute('aria-pressed',String(index===selected))
  }
 }
 function catalog(inside:boolean,i:number){
  preview??=displayCase()
  const list=inside?furnishings.slice(0,islandStart):decorShop // Island pieces are sold on their island.
  const item=list[i]!
  body.replaceChildren()
  const tabs=row()
  for(const [j,title] of ['집 안 가구','마을 소품'].entries()){
   const tab=button(tabs,title,()=>{status.textContent='';catalog(!j,0)})
   tab.setAttribute('aria-pressed',String(!j===inside))
  }
  button(tabs,'돌려 보기',()=>preview!.turn())
  const theme=inside?furnitureThemes.find(t=>i>=t.from&&i<t.to)!:undefined
  if(theme){
   const kinds=row();kinds.className='row kinds'
   for(const t of furnitureThemes)if(t.from<islandStart)button(kinds,t.name,()=>{status.textContent='';catalog(true,t.from)}).setAttribute('aria-pressed',String(t===theme))
  }
  if(inside){
   selectedFurniture=i
   const section=document.createElement('section')
   section.className='todayShelf'
   const label=document.createElement('h3')
   label.textContent='오늘의 추천 가구'
   const display=document.createElement('div')
   display.className='todayItems';display.setAttribute('role','group');display.setAttribute('aria-label','오늘의 추천 가구')
   const hint=document.createElement('p')
   hint.textContent='매일 오전 6시 교체 · 추천 외 가구도 구매할 수 있어요.'
   section.append(label,display,hint);body.append(section)
   fillRecommendations(display,i)
  }
  // The whole shelf at a glance, as photographs of the very models on sale.
  const shelf=document.createElement('div')
  shelf.className='photoShelf';shelf.setAttribute('role','group');shelf.setAttribute('aria-label','사진으로 고르기')
  list.forEach((v,j)=>{
   if(theme&&(j<theme.from||j>=theme.to))return
   const b=button(shelf,'',()=>{status.textContent='';catalog(inside,j)})
   b.innerHTML=inside?furniturePhoto(j):propPhoto(decorShop[j]!.kind)
   b.title=v.name
   b.setAttribute('aria-label',v.name);b.setAttribute('aria-pressed',String(j===i))
  })
  body.append(shelf)
  const picked=shelf.children[i-(theme?.from??0)] as HTMLElement
  shelf.scrollLeft=picked.offsetLeft-(shelf.clientWidth-picked.offsetWidth)/2
  preview.mount(body)
  preview.select(inside,i)
  const line=row()
  button(line,'이전',()=>{status.textContent='';catalog(inside,(i+list.length-1)%list.length)})
  const name=document.createElement('select')
  name.setAttribute('aria-label',inside?'가구 목록':'소품 목록')
  list.forEach((v,j)=>name.add(new Option((j+1)+'. '+v.name,String(j))))
  name.value=String(i)
  name.onchange=()=>{status.textContent='';catalog(inside,Number(name.value))}
  line.append(name)
  button(line,'다음',()=>{status.textContent='';catalog(inside,(i+1)%list.length)})
  const s=ctx.stock()
  const locked=inside?furnitureAvailable(i,islandNow(),ctx.chapters()):''
  if(inside){
   const tip=document.createElement('p'),piece=furnishings[i]!
   tip.className='tip'
   tip.textContent=(i===19?'겨울 한정 · ':i===20?'축제 선물 · ':'')+uses[i]+'　'+piece.w+' × '+piece.d+' m'
   body.append(tip)
  }
  const help=document.createElement('p')
  help.textContent=(inside?'구매한 수량만큼 배치하고 회수하면 다시 보관할 수 있어.':'구매한 소품은 마을 꾸미기 가방에 넣어 둘게.')
  body.append(help);balance()
  const actions=row()
  const owned=inside&&i===20&&s.furniture?.includes(i)
  if(inside)help.textContent+=' · 소유 '+(s.furniture?.filter(n=>n===i).length??0)+'개'
  if(locked&&!owned)help.textContent=locked
  const buy=button(actions,owned?'보유 중':!item.price?'선물 받기':item.price+'마일 구매',()=>{
   if(!buy.isConnected||buy.disabled)return
   if(inside&&lastPurchase?.inside&&lastPurchase.index===i&&performance.now()-lastPurchase.at<350)return
   if(ctx.locked()){status.textContent='저장 상태를 먼저 확인해 줘.';return}
   const error=inside?buyFurniture(s,i,islandNow(),ctx.chapters()):buyDecor(s,i)
   if(error){status.textContent=error;return}
   buy.disabled=true;lastPurchase={inside,index:i,at:performance.now()}
   status.textContent=ctx.save()?item.name+' 구입 완료!':'이번 접속 동안만 보관해.'
   catalog(inside,i)
  })
  buy.className='buy';buy.disabled=!!owned||!!locked
  if(!inside)button(actions,'마을 꾸미기',()=>{panel.close();ctx.decorate()})
 }
 // Take the money and hand it over; the answer says why it could not be done.
 function serve(kind:'tea'|'cookie'){
  if(ctx.locked())return '저장 상태를 먼저 확인해 줘.'
  if(!order(ctx.stock(),kind))return '마일이 부족해.'
  ctx.meet(bottaHomes[today<0?duty(islandNow()):today]!.id,kind);ctx.save()
  panel.close();ctx.snack(kind)
 }
 function open(i:0|1,item=0){
  if(panel.open)return
  ctx.reset();panel.classList.toggle('coffee',i===0)
  heading.textContent=shops[i].name;panel.querySelector('.keeper')!.textContent=visitShop(i?'furniture':'cafe');status.textContent='';body.replaceChildren()
  if(i)catalog(true,item)
  else{
   const index=today<0?duty(islandNow()):today
   const host=bottaHomes[index]!
   const hello=['나는 오늘 디카페인! 칼로리도 디카페인이면 좋겠다.','컵을 데워 뒀어. 창가의 햇살도 한 스푼 담았고.','게임 저장하고 왔어. 오늘도 불고추 라테 도전할래?','메롱! 거품 위에 원식이 얼굴 그리는 실험 중이야.']
   const line=document.createElement('p')
   line.textContent='오늘의 바리스타 · '+host.name+' — '+(ctx.meet(host.id,'talk')??hello[index])
   body.append(line)
   const buttons=row()
   for(const kind of ['tea','cookie'] as const)button(buttons,(kind==='tea'?'별콩 라테':'별 쿠키')+' · '+price[kind]+'마일',()=>{status.textContent=serve(kind)??''})
   balance()
  }
  panel.showModal()
 }
 return {opened:()=>panel.open,open,serve,tick,nearby(x:number,z:number){
  const shop=atStore(x,z)
  if(shop)return {label:shop.name+' 들어가기',run:()=>ctx.enter(shop.id)}
 }}
}
