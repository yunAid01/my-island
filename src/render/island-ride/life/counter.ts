import {buyFurniture,furnishings} from '../../../world/furniture/furniture.ts'
import {islandStart,setThemes} from '../../../world/furniture/furniture-sets.ts'
import {cutFare,dyeFare,hairColors,hairStyles,isleCuts,readHair,readLook,type Hair,type HairColor,type HairStyle} from '../../../world/wardrobe/hair.ts'
import {isleClothes} from '../../../world/far-isles/wares.ts'
import type {IslesLog} from '../../../world/far-isles/life/log.js'
import {quests} from '../../../world/far-isles/life/quest-list.ts'
import {buyPetClothes,petClothes} from '../../../world/pets/pet-clothes.ts'
import {rackOf,type DressId} from '../../../world/pets/pet-looks.ts'
import {clothes,type Wardrobe} from '../../../world/wardrobe/player-clothes.ts'
import type {IsleId} from '../../../world/travel/station-lines.ts'
import {petPictures} from '../../pets/pet-pictures.ts'
import {furniturePhoto} from '../../icons/prop-photo.ts'
import {samples} from '../../wardrobe/tailor-parts.ts'
import {cutPhoto} from './cut-photo.ts'
import type {Trying} from './fitting.ts'
import type {Purse} from './keeper.ts'

export type Kind='tackle'|'cloth'|'pet'|'room'|'hair'|'dye'
/** The parts of the game a shop on an island needs: the closet, the pets and the mirror. */
export type Till=Purse&{
 seat:()=>number
 closet:{read:(seat:number)=>Wardrobe,apply:(seat:number,index:number)=>string}
 hair:{look:()=>string|undefined,cut:(next?:Hair)=>boolean}
 pets:{friends:()=>readonly DressId[],wear:(id:DressId,n?:number)=>boolean}
}
export type Card={key:string,name:string,note:string,miles:number,color:number,owned?:boolean,worn?:boolean,gift?:boolean}

const has=<K extends string>(all:Partial<Record<K,unknown>>,key:string):key is K=>Object.hasOwn(all,key)
let drawCloth:ReturnType<typeof samples>|undefined,drawPets:ReturnType<typeof petPictures>|undefined
/** Everything for sale on one island. The page shows it; prices, stock and
 *  ownership are settled here with the very rules of the shops at home. */
export function shopCounter(isle:IsleId,till:Till,on:Trying,log:()=>IslesLog){
 const {home,save,locked,now}=till,closet=()=>till.closet.read(till.seat())
 const worn=()=>readLook(till.hair.look()).hair??{style:'own' as HairStyle,color:'own' as HairColor}
 const earned=(id:string)=>quests.some(q=>q.gift?.id===id&&!!log()['done.'+q.id])
 const style=(id:string,color=worn().color)=>`${id}-${color}` as Hair,dyed=(id:string)=>`${worn().style}-${id}` as Hair
 function cards(kind:Kind):Card[]{
  if(kind==='cloth'){
   const {owned,wearing}=closet()
   return clothes.flatMap((c,i)=>{
    const ware=isleClothes.find(w=>w===c);if(ware?.isle!==isle)return []
    const mine=owned.includes(i),gift=!ware.miles;if(gift&&!mine&&!earned(ware.id))return []
    return [{key:''+i,name:ware.name,note:ware.note,miles:ware.miles,color:ware.color,owned:mine,worn:wearing===i,gift}]
   })
  }
  if(kind==='pet')return petClothes.flatMap((o,i)=>o.season===7&&(o as {isle?:IsleId}).isle===isle?[{key:''+i,name:o.name,note:o.note,miles:o.miles,color:o.color,owned:rackOf(home()).owned.includes(i)}]:[])
  if(kind==='room'){
   return setThemes.filter(k=>k.name.startsWith(isle==='dankook'?'캠퍼스':'미래도시')||k.name.startsWith('도시')&&isle!=='dankook').flatMap(t=>furnishings.slice(t.from,t.to).map((f,i)=>({key:''+(t.from+i),name:f.name,note:'집에 돌아가면 가구 보관함에 있어요.',miles:f.price,color:0xf4ead2,owned:!!home().furniture?.includes(t.from+i)})))
  }
  if(isle!=='future-city')return []
  if(kind==='hair')return [...Object.keys(isleCuts) as HairStyle[],'own' as const].map(id=>({key:id,name:hairStyles[id],note:id==='own'?'처음 모습 그대로 돌아가요.':'이발사 싹둑이 여기서만 해 주는 머리예요.',miles:id==='own'?0:cutFare,color:hairColors[worn().color][1]||0x6b4a3a,worn:worn().style===id}))
  return (Object.keys(hairColors) as HairColor[]).map(id=>({key:id,name:hairColors[id][0],note:'지금 머리 모양 그대로 색만 바꿔요.',miles:id==='own'?0:dyeFare,color:hairColors[id][1]||0x6b4a3a,worn:worn().color===id}))
 }
 function off(){delete on.cloth;delete on.pet;delete on.hair}
 return {cards,off,fare:()=>home().miles,
  /** Puts it on in front of the mirror; nothing is paid and nothing is kept. */
  fit(kind:Kind,key:string){
   off()
   if(kind==='cloth'&&clothes[+key])on.cloth=+key
   if(kind==='pet'&&petClothes[+key])on.pet=+key
   if(kind==='hair'&&has(hairStyles,key))on.hair=style(key)
   if(kind==='dye'&&has(hairColors,key))on.hair=dyed(key)
  },
  /** Answers what happened in words, and whether it went well. */
  buy(kind:Kind,key:string):{ok:boolean,words:string}{
   const card=cards(kind).find(c=>c.key===key),no=(words:string)=>({ok:false,words}),yes=(words:string)=>({ok:true,words})
   if(!card)return no('지금은 살 수 없어요.');if(locked())return no('저장 상태를 확인해 주세요.')
   const lack=card.miles-home().miles
   if(lack>0&&(kind==='room'||!card.owned&&!card.worn))return no(`${lack.toLocaleString('ko-KR')}마일이 더 필요해요.`)
   if(kind==='cloth'){
    const said=till.closet.apply(till.seat(),+key)
    return said==='saved'?yes(`${card.name}, 잘 어울려요!`):no(said==='same'?'벌써 입고 있어요!':'지금은 갈아입을 수 없어요.')
   }
   if(kind==='pet'){
    if(!card.owned&&buyPetClothes(home(),+key))return no('지금은 살 수 없어요.')
    save();const dressed=till.pets.friends().filter(id=>till.pets.wear(id,+key)).length
    return yes(dressed?`${card.name}, 친구들이 다 같이 입었어요!`:`${card.name}을 옷장에 넣었어요.`)
   }
   if(kind==='room'){const why=buyFurniture(home(),+key,now());if(why)return no(why);save();return yes(`${card.name}, 집 보관함으로 보냈어요!`)}
   if(card.worn)return no('지금 하고 있는 머리예요.')
   const next=kind==='hair'?style(key,key==='own'?'own':undefined):dyed(key),read=readHair(next)
   if(!till.hair.cut(read&&next!==`own-own`?next:undefined))return no('이 기기에 머리를 저장하지 못했어요.')
   home().miles-=card.miles;save();return yes(`싹둑싹둑! ${card.name} 완성이에요.`)
  },
  /** Photographs of the very things on sale, laid into the page's own cards. */
  photos(kind:Kind,hosts:readonly [string,HTMLElement][]){
   if(kind==='tackle'){void Promise.all([import('./isle-tackle.ts'),import('../../icons/prop-photo.ts')]).then(([m,p])=>{for(const [key,host] of hosts)host.innerHTML=p.livePhoto('tackle-'+key,()=>m.tackleShow(key))},()=>{});return}
   if(kind==='cloth')(drawCloth??=samples())(hosts.map(([key,host])=>[+key,host]))
   for(const [key,host] of hosts){
    if(kind==='pet')host.replaceChildren((drawPets??=petPictures()).outfit(+key))
    if(kind==='hair')host.innerHTML=cutPhoto(key as HairStyle,hairColors[worn().color][1]||0x3b302c)
    if(kind==='room')host.innerHTML=furniturePhoto(+key)
   }
  },
  /** A quest's present is put on straight away; it also waits at the shop. */
  present(id:string){const i=clothes.findIndex(c=>isleClothes.some(w=>w===c&&w.id===id));return i>0&&till.closet.apply(till.seat(),i)==='saved'}
 }
}
export type ShopCounter=ReturnType<typeof shopCounter>
if(islandStart!==setThemes.find(t=>t.name==='캠퍼스')!.from)throw Error('island furniture moved')
