import {insectCatch,scoopCatch,mineOre} from '../../../src/world/gear-dungeon/distinct-tools.ts'
import {fish,canCatch} from '../../../src/world/fishing/catalog/fishing.ts'
import {perkDemo} from '../../../src/world/gear-dungeon/island-passives.ts'
import * as T from 'three'
import {specialtyModel} from '../../../src/render/gear-dungeon/specialty-model.ts'
import {islandGear,islandIds,tiers,type Tier} from '../../../src/world/gear-dungeon/gear.ts'
import {anglingEffects,craftKinds,specialty,clothingComfort,gatheringEffect,type CraftKind,type Specialty} from '../../../src/world/gear-dungeon/specialty-craft.ts'
import type {IslandId} from '../../../src/world/land/islands.ts'
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as T
const options=(id:string,arr:readonly [string,string][])=>get<HTMLSelectElement>(id).replaceChildren(...arr.map(([value,text])=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o}))
const names={rod:'낚싯대',float:'찌',net:'채집망',axe:'도끼',shovel:'삽',clothes:'옷','insect-net':'곤충채집망','scoop-net':'뜰채','pickaxe':'곡괭이'}
options('island',islandIds.map(i=>[i,islandGear[i].name]));options('kind',craftKinds.map(i=>[i,names[i]]));options('tier',tiers.map(i=>[String(i),i+'단계']))
get<HTMLSelectElement>('tier').value='10'
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=T.ACESFilmicToneMapping
get('stage').append(renderer.domElement);const scene=new T.Scene();scene.background=new T.Color(0xe3e9dd)
scene.add(new T.HemisphereLight(0xfff6de,0x96a9c4,3));const sun=new T.DirectionalLight(0xffeccd,2);sun.position.set(-5,8,6);scene.add(sun)
const view=new T.OrthographicCamera(-1,1,1,-1,.1,100);let model:T.Group|null=null
const sides={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],above:[0,1,0],below:[0,-1,0],angle:[.55,.35,1]} as const
options('side',Object.keys(sides).map(s=>[s,s]));get<HTMLSelectElement>('side').value='angle'
function draw(){
 if(!model)return
 const b=new T.Box3().setFromObject(model),size=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3())
 const host=get('stage'),aspect=Math.max(.3,host.clientWidth/host.clientHeight),radius=Math.max(size.x,size.y,size.z)*.68/Math.min(1,aspect)
 renderer.setSize(host.clientWidth,host.clientHeight,false);view.left=-radius*aspect;view.right=radius*aspect;view.top=radius;view.bottom=-radius;view.updateProjectionMatrix()
 const side=get<HTMLSelectElement>('side').value as keyof typeof sides
 const [x,y,z]=sides[side];view.up.set(0,1,0);if(side==='above'||side==='below')view.up.set(0,0,side==='above'?-1:1)
 view.position.copy(mid).add(new T.Vector3(x,y,z).normalize().multiplyScalar(20));view.lookAt(mid);renderer.render(scene,view)
 get('stats').textContent='Draw calls '+renderer.info.render.calls+' · Triangles '+renderer.info.render.triangles
}
function refresh(){
 if(model){model.traverse(o=>{if(o instanceof T.Mesh&&o.userData.ownGeometry)o.geometry.dispose()});scene.remove(model)}
 const c:Specialty={island:get<HTMLSelectElement>('island').value as IslandId,kind:get<HTMLSelectElement>('kind').value as CraftKind,tier:Number(get<HTMLSelectElement>('tier').value) as Tier}
 const spec=specialty(c),x={region:c.island,water:spec.theme.water,weather:spec.theme.weather},fit=get<HTMLSelectElement>('fit').value==='fit'
 if(!fit){x.region=c.island==='lava'?'ice':'lava';x.water=x.water==='sea'?'lake':'sea';x.weather=x.weather==='clear'?'rain':'clear'}
 model=specialtyModel(scene,c);get('title').textContent=islandGear[c.island].name+' '+names[c.kind]+' '+c.tier+'단계'
 get('recipe').textContent=spec.resource+' '+spec.cost.units+'개 / '+spec.cost.miles+'마일 / 탐험 단계 '+c.tier
 const pct=(n:number)=>(n*100).toFixed(1)+'%'
 if(c.kind==='float'||c.kind==='rod'){
  const base=anglingEffects('basic',0,x),e=anglingEffects('basic',0,x,c.kind==='rod'?c:undefined,c.kind==='float'?c:undefined)
  get('effect').textContent='희귀 확률 '+pct(base.rare)+' → '+pct(e.rare)+' / 입질 '+(1.4+e.castWindow).toFixed(2)+'초 / 정밀 +'+e.precision.toFixed(3)+' / 전투 시간 +'+e.seconds.toFixed(2)+'초 / 허용 오차 +'+e.window.toFixed(3)
 }else if(c.kind==='insect-net'){
  const e=insectCatch(c,{...x,hour:12},true,.5);get('effect').textContent='곤충 포획 확률 '+pct(e.chance)+' / 행동 시간 '+pct(e.seconds)
 }else if(c.kind==='scoop-net'){
  const candidate=fish.find(f=>f.region===x.region&&f.period!=='rare'&&canCatch(f.name,'basic','net'))
  const e=scoopCatch(c,{...x,hour:12},candidate?.name??'',.5);get('effect').textContent='허용 어종 '+(candidate?.name??'없음')+' / 뜰채 성공 '+pct(e.chance)+' / 희귀 조건 보존'
 }else if(c.kind==='pickaxe'){
  const e=mineOre(c,{...x,hour:12},1,.5);get('effect').textContent='광석 추가 확률 '+pct(e.bonusChance)+' / 채광 시간 '+pct(e.seconds)
 }else if(c.kind==='clothes'){
  const e=clothingComfort(c,x.region,x.weather);get('effect').textContent='피로도 '+pct(e.fatigueMultiplier)+' / 쾌적함 '+e.comfort+'/100'
 }else{
  const e=gatheringEffect(c,x.region,c.kind==='axe'?'wood':c.kind==='net'?'fiber':'stone',x.weather);get('effect').textContent='행동 시간 '+pct(e.actionSeconds)+' / 추가 획득 가능성 '+pct(e.bonusChance)
 }
 const perk=perkDemo(c)
 if(perk&&fit)get('effect').textContent+=' / '+perk.title+' · 추가 '+pct(perk.bonusChance)+' · 이동 안정 '+pct(perk.stability)+' · 발견 '+pct(perk.discoveryChance)+' · 피로 '+pct(perk.fatigueFactor)
 draw()
}
for(const id of ['island','kind','tier','fit'])get<HTMLSelectElement>(id).onchange=refresh
get<HTMLSelectElement>('side').onchange=draw;new ResizeObserver(draw).observe(get('stage'));refresh()
