import {fruitKinds,fruitRow,validWoods} from '../src/world/timber/woods-save.js'
import {placeReach,worldReach} from '../src/world/homes/home-bounds.js'
import {validWhaleSightings} from '../src/world/nature/whale-sightings.js'
import {validAttendance} from '../src/world/quests/attendance.js'
import {validBuild} from '../src/world/build/save.js'
import {validStarlight} from '../src/world/quests/life-calendar.js'
import {validQuests as quests} from '../src/world/quests/quest-save.js'
import {validRoomStorage} from './room-storage-validation.js'
import {validJourney} from '../src/world/homes/lantern-save.js'
import {validPost} from '../src/world/mail/post.js'
import {validForage,validInsects} from '../src/world/nature/forage-save.js'
import {validFreePlots} from '../src/world/farming/free-farm-save.js'
import {validTankJournal} from '../src/world/homes/home-tank-save.js'
import {extraFish} from '../src/world/fishing/catalog/fish-expansion.js';import {lavaNames} from '../src/world/fishing/catalog/lava-names.js';import {baitFish} from '../src/world/fishing/catalog/bait-fish.js';import {validIsleBait} from '../src/world/fishing/gear/isle-bait-save.js'
import {validTownFields} from '../src/world/plaza/new-town-save.js'
import {validWatercraft} from '../src/world/boats/watercraft.js'
import {validFishingKit} from '../src/world/fishing/gear/fishing-kit.js';import {flowerKinds} from '../src/world/nature/flower-kinds.js';import {barrelKinds} from '../src/world/gifts/gift-store.js';import {validHalls} from '../src/world/halls/save.js'
// Version 1 is a strict save format. Keep the fish keys in sync with the game catalog.
const species=new Set([
 '귤빛돔 달점농어 버들붕어 모래망둑 청보리송사리 달무리메기 조약돌복 수국금붕어 노을숭어 소라볼락 진주고래치 별사탕비단잉어',
 '불씨망둑 흑요장어 마그마가오리 불씨복 잿빛장어 홍옥놀래기 숯점돔 화산송사리 잿불아귀 용암지느러미 홍련쏠배감펭 불새비늘치',
 '구름날치 노을송사리 번개꼬리 깃털피라미 무지개돔 솜털복 돌풍은어 새벽비늘치 우박쏘가리 산들바람잉어 천둥가오리 금빛날개돛새치',
 '눈꽃빙어 서리연어 유리넙치 눈꽃송어 빙하대구 눈송이복 고드름장어 백설가자미 청빙농어 눈별산천어 오로라가오리 빙정왕연어',
 '수련베타 황금피라냐 덩굴메기 수련피라냐 이끼메기 초록디스커스 덩굴장어 왕잎구피 정글가아 꽃잎시클리드 황금아로와나 비취왕가오리',
 '별빛아귀 산호해마 등불곰치 심연초롱어 푸른리본장어 검은점해마 진주복 유령가오리 눈먼동굴치 홍산호돔 심해왕실러캔스 수정투명아귀',
 '달빛잉어 모래복어 선인장붕어 모래보리멸 별사막가자미 오아시스송사리 사금메기 낙타혹돔 노을모래치 야자잎구피 유리해마 신기루황제잉어',
 '도토리피라미 밤톨볼락 솔잎미꾸리 도토리복 밤송이볼락 개암열매돔 잣송이장어 호두금붕어 갈잎농어 솔방울망둑 단풍잉어 왕도토리비늘치',
 '월광유영어 은하꼬리 초승비늘 별똥송사리 달토끼복 월석붕어 푸른혜성치 운석망둑 분화구대구 은하정어리 개기월식가오리 별자리용어',
].join(' ').split(' '))
for(const name of [...extraFish.map(f=>f.name),...lavaNames,...baitFish.map(f=>f.name)])species.add(name)
const regions=['home','lava','sky','ice','amazon','deep','desert','squirrel','moon']
const tools=['','rod','net','shovel','hammer','axe','can','sword','spear','pick','bugnet']
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const fields=(v,keys)=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const natural=n=>Number.isSafeInteger(n)&&n>=0
const fixed=(v,n,check=natural)=>Array.isArray(v)&&v.length===n&&Object.keys(v).length===n&&v.every(check)
const unique=(v,n,check)=>Array.isArray(v)&&v.length<=n&&new Set(v).size===v.length&&fixed(v,v.length,check)
// Keep the wire format in sync with src/world/homes/yard.ts. The center lane stays clear.
function yard(slots){
 const occupied=new Set()
 return fixed(slots,slots?.length===20?20:10,slot=>{
  if(slot===null||slot==='bag')return true
  if(!fixed(slot,3))return false
  const [col,row,turn]=slot
  if(col>8||col===4||row>3||turn>3)return false
  const cell=row*9+col
  if(occupied.has(cell))return false
  occupied.add(cell)
  return true
 })
}
function retreats(records){
 return record(records)&&Object.entries(records).every(([id,s])=>
  id!=='home'&&regions.includes(id)&&fields(s,['built','style','planted','watered','stock','wins'])&&
  typeof s.built==='boolean'&&[s.style,s.planted,s.watered,s.stock,s.wins].every(natural)&&
  s.style<3&&(s.built||s.style===0)&&(!s.watered||s.planted>0&&s.watered>=s.planted))
}
function plot(p){
 return fields(p,['crop','watered','dug'])&&typeof p.dug==='boolean'&&
  [-1,0,1,2,3].includes(p.crop)&&(p.crop!==3||p.dug)&&(p.watered===-1||natural(p.watered))
}
function settlement(s,role){
 const keys=['badges','worms','letter','rest','gear','miles','wood','axe','can','built','levels','stock','plots','cut','caught','harvested']
 if(!record(s))return false
 if(Object.hasOwn(s,'attendance')){
  if(!validAttendance(s.attendance))return false
  keys.push('attendance')
 }
 if(Object.hasOwn(s,'starlight')){
  if(!validStarlight(s.starlight))return false
  keys.push('starlight')
 }
 if(Object.hasOwn(s,'bait')){
  if(!fields(s.bait,['selected','stock'])||!natural(s.bait.selected)||s.bait.selected>3||!fixed(s.bait.stock,3))return false
  keys.push('bait')
 }if(Object.hasOwn(s,'isleBait')){if(!validIsleBait(s.isleBait))return false;keys.push('isleBait')}
 if(Object.hasOwn(s,'aquarium')){
  if(!natural(s.aquarium)||s.aquarium>2)return false
  keys.push('aquarium')
 }
 for(const k of ['cupboard','dishes']){
  if(!Object.hasOwn(s,k))continue
  if(!fixed(s[k],4))return false
  keys.push(k)
 }
 if(!validRoomStorage(s,role,keys,fixed))return false
 if(Object.hasOwn(s,'forage')){
  if(!validForage(s.forage))return false
  keys.push('forage')
 }
 if(Object.hasOwn(s,'insects')){
  if(!validInsects(s.insects))return false
  keys.push('insects')
 }
 if(Object.hasOwn(s,'freePlots')){
  if(!validFreePlots(s.freePlots))return false
  keys.push('freePlots')
 }
 if(Object.hasOwn(s,'meadow')){
  const m=s.meadow
  if(!fields(m,['beds','rails'])||!fixed(m.beds,24,p=>p===null||plot(p)&&p.dug&&(p.crop>=0||p.watered===-1))||
    !unique(m.rails,26,n=>natural(n)&&n<26))return false
  keys.push('meadow')
 }
 if(Object.hasOwn(s,'seeds')){
  if(![3,4].some(n=>fixed(s.seeds,n)))return false
  keys.push('seeds')
 }
 if(Object.hasOwn(s,'picked')){
  if(!fixed(s.picked,10))return false
  keys.push('picked')
 }
 for(const [key,check] of [['fruit',fruitRow],['woods',validWoods],['halls',validHalls]])if(Object.hasOwn(s,key)){
  if(!check(s[key]))return false
  keys.push(key)
 }
 if(Object.hasOwn(s,'orchard')){
  const o=s.orchard
  if(!fields(o,['seeds','trees'])||!fruitRow(o.seeds)||!fixed(o.trees,o.trees?.length===12?12:6,p=>p===null||
    fields(p,['kind','ready','grown','felled'])&&natural(p.kind)&&p.kind<fruitKinds&&natural(p.ready)&&
    natural(p.grown)&&p.ready>=p.grown&&typeof p.felled==='boolean'))return false
  keys.push('orchard')
 }
 if(Object.hasOwn(s,'rodRack')){
  const r=s.rodRack,ids=['river','ocean','star','willow','coral','comet']
  if(!fields(r,['owned','equipped'])||!unique(r.owned,ids.length,id=>ids.includes(id))||
   (r.equipped!=='basic'&&!r.owned.includes(r.equipped)))return false
  keys.push('rodRack')
 }
 if(Object.hasOwn(s,'fishingKit')){
  if(!validFishingKit(s.fishingKit))return false
  keys.push('fishingKit')
 }
 if(Object.hasOwn(s,'whaleSightings')){
  if(!validWhaleSightings(s.whaleSightings))return false
  keys.push('whaleSightings')
 };if(!validTownFields(s,keys))return false
 if(Object.hasOwn(s,'watercraft')){
  if(!validWatercraft(s.watercraft))return false
  keys.push('watercraft')
 }
 if(Object.hasOwn(s,'garage')){
  if(!unique(s.garage,4,id=>['motorbike','car','tank','dragon'].includes(id)))return false
  keys.push('garage')
 }
 if(Object.hasOwn(s,'eastFarm')){
  if(typeof s.eastFarm!=='boolean')return false
  keys.push('eastFarm')
 }
 if(Object.hasOwn(s,'decor')){
  const kinds=['bench','bloom','post','mill','table','light','fir','snowman','gifts','cane','wreath',...barrelKinds,...flowerKinds]
  const occupied=new Set(),barrels=new Set()
  if(!Array.isArray(s.decor)||s.decor.length>120||!fixed(s.decor,s.decor.length,item=>{
   if(!Array.isArray(item)||!kinds.includes(item[0]))return false
   if(barrelKinds.includes(item[0])){if(barrels.has(item[0]))return false;barrels.add(item[0])}
   if(item.length===1)return true
   if(item.length!==4)return false
   const [,x,z,turn]=item
   if(![x,z].every(n=>Number.isInteger(n)&&Math.abs(n)<=placeReach)||!natural(turn)||turn>3)return false
   const key=x+','+z
   if(occupied.has(key))return false
   occupied.add(key)
   return true
  }))return false
  keys.push('decor')
 }
 if(Object.hasOwn(s,'build')){
  if(!validBuild(s.build))return false
  keys.push('build')
 }
 if(Object.hasOwn(s,'fireUntil')){
  if(!natural(s.fireUntil))return false
  keys.push('fireUntil')
 }
 if(Object.hasOwn(s,'relics')){
  const rack=s.relics
  const swords=['lava','amazon','desert','moon']
  if(!fields(rack,['owned','sword','spear'])||!unique(rack.owned,8,id=>id!=='home'&&regions.includes(id))||
    rack.sword!==null&&(!rack.owned.includes(rack.sword)||!swords.includes(rack.sword))||
    rack.spear!==null&&(!rack.owned.includes(rack.spear)||swords.includes(rack.spear)))return false
  keys.push('relics')
 }
 if(record(s)&&Object.hasOwn(s,'forged')){
  if(!unique(s.forged,2,id=>id==='sword'||id==='spear'))return false
  keys.push('forged')
 }
 return fields(s,keys)&&
  unique(s.badges,regions.length,id=>regions.includes(id))&&
  [s.worms,s.rest,s.miles,s.wood,s.caught,s.harvested].every(natural)&&(s.letter===-1||natural(s.letter))&&
  [s.axe,s.can,s.built].every(v=>typeof v==='boolean')&&fixed(s.levels,2,n=>natural(n)&&n<=3)&&
  fixed(s.gear,3)&&(fixed(s.stock,3)||fixed(s.stock,4))&&fixed(s.cut,10)&&(fixed(s.plots,4,plot)||fixed(s.plots,12,plot))
}
function journal(book){
 return record(book)&&Object.entries(book).every(([name,e])=>
  species.has(name)&&(fields(e,['count','total','best'])||fields(e,['count','total','best','donated'])&&
   typeof e.donated==='boolean')&&[e.count,e.total,e.best].every(natural)&&
  e.best>0&&e.total>0&&e.total>=e.count&&(!e.donated||e.count<e.total))
}
// Keep the wire format in sync with src/world/quests/hourly-quests.ts.
export function validProfile(value,role){
 const keys=['version','role','home','fish','gifts','tool','spot']
 if(!record(value))return false
 if(Object.hasOwn(value,'homeTank')){if(!validTankJournal(value.homeTank,value.fish,name=>species.has(name)))return false;keys.push('homeTank')}
 if(Object.hasOwn(value,'journey')){if(!validJourney(value.journey))return false;keys.push('journey')}
 if(Object.hasOwn(value,'post')){
  if(!validPost(value.post,role))return false
  keys.push('post')
 }
 if(Object.hasOwn(value,'daily')){
  if(!fields(value.daily,['day','done','kind','from','base','topic']))return false
  const {day,done,kind,from,base,topic}=value.daily
  if(![day,done,kind,base,topic].every(natural)||done>2||kind>3||topic>2||
   (from===-1?done===0:!natural(from)||from>83||from!==4&&from%10>3||done===2))return false
  keys.push('daily')
 }
 if(Object.hasOwn(value,'quests')){
  if(!quests(value.quests))return false
  keys.push('quests')
 }
 if(Object.hasOwn(value,'wardrobe')){
  // Clothing indices match the append-only catalog in src/world/wardrobe/player-clothes.ts.
  const w=value.wardrobe
  if(!(fields(w,['owned','wearing'])||fields(w,['owned','wearing','hat']))||!unique(w.owned,162,n=>natural(n)&&n<162)||
   (Object.hasOwn(w,'hat')&&!w.owned.includes(w.hat))||
   !w.owned.includes(0)||!w.owned.includes(w.wearing))return false
  keys.push('wardrobe')
 }
 if(Object.hasOwn(value,'retreats')){
  if(!retreats(value.retreats))return false
  keys.push('retreats')
 }
 if(Object.hasOwn(value,'yard')){
  if(!yard(value.yard))return false
  keys.push('yard')
 }
 if(Object.hasOwn(value,'petOutfits')){
  const allowed=role===0?['boksul','tiger','curl','plaza','dragon','nyang','tosil','mongsil']:['park','wawa','dragon','nyang','tosil','mongsil']
  if(!record(value.petOutfits)||!Object.entries(value.petOutfits).every(([id,look])=>
   allowed.includes(id)&&['base','sheep','bunny','acorn','star'].includes(look)))return false
  keys.push('petOutfits')
 }
 if(Object.hasOwn(value,'boksul')){
  if(role!==0||!['sheep','pajamas'].includes(value.boksul))return false
  keys.push('boksul')
 }
 if(Object.hasOwn(value,'looks')){
  const validLook=(n,i)=>natural(n)&&n<[3,2,3,3,4,2][i]
  if(!fixed(value.looks,5,validLook)&&!fixed(value.looks,6,validLook))return false
  keys.push('looks')
 }
 if(Object.hasOwn(value,'receipts')){
  if(!fixed(value.receipts,3)&&!fixed(value.receipts,8)&&!fixed(value.receipts,33))return false
  keys.push('receipts')
 }
 if(!fields(value,keys))return false
 const {version,home,fish,gifts,tool,spot}=value
 return version===1&&(role===0||role===1)&&value.role===role&&settlement(home,role)&&journal(fish)&&
  unique(gifts,5,n=>natural(n)&&n<5)&&tools.includes(tool)&&
  (fields(spot,['zone','seed','x','z','yaw'])||
   fields(spot,['zone','seed','x','z','yaw','route'])&&spot.route===2&&spot.seed===0&&spot.zone!=='home')&&regions.includes(spot.zone)&&natural(spot.seed)&&spot.seed<100&&
  [spot.x,spot.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=worldReach)&&Number.isFinite(spot.yaw)
}
