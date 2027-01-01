import type {Region} from '../land/terrain.ts'
import {fieldMonster} from './field-monsters.ts'
import type {FieldSpecies} from './field-species.ts'

/** How a monster fights: one leap, two leaps in a row, a long dash, a stomp all round it or something thrown from afar. */
export type Style='pounce'|'twice'|'charge'|'slam'|'spit'
type Isle=Exclude<Region,'home'>
type Row=readonly [kind:string,name:string,flies:0|1,hp:number,size:number,style:Style]
// Eight more kinds for every travel island. The last of each four is a boss.
const arrivals={
 lava:[['snail','마그마달팽이',0,8,1.15,'spit'],['wisp','꼬마도깨비불',1,8,1.1,'twice'],['quill','화산고슴도치',0,10,1.15,'charge'],['scorpion','흑요석전갈왕',0,34,1.8,'twice'],
  ['mole','용암두더지',0,10,1.15,'charge'],['toad','화산두꺼비',0,10,1.15,'spit'],['bat','불박쥐',1,8,1.1,'twice'],['phoenix','불사조',1,36,1.7,'spit']],
 sky:[['lamb','뭉게구름양',0,8,1.15,'charge'],['cloud','심술먹구름',1,8,1.15,'spit'],['crane','번개두루미',0,10,1.15,'twice'],['lion','폭풍갈기사자',0,36,1.75,'slam'],
  ['balloon','열기구토끼',1,8,1.15,'spit'],['pinwheel','바람개비요정',1,8,1.15,'twice'],['seal','구름물범',0,10,1.15,'slam'],['castle','하늘성거북',0,40,1.55,'slam']],
 ice:[['penguin','눈썰매펭귄',0,8,1.15,'charge'],['snowman','심술눈사람',0,10,1.15,'spit'],['flake','눈꽃요정',1,8,1.1,'twice'],['mammoth','빙하매머드',0,36,1.75,'slam'],
  ['igloo','이글루소라게',0,10,1.15,'slam'],['reindeer','썰매순록',0,10,1.15,'charge'],['narwhal','외뿔고래',1,8,1.15,'charge'],['yeti','설산예티',0,38,1.6,'spit']],
 amazon:[['chameleon','무지개카멜레온',0,8,1.15,'spit'],['chomper','덥석먹보꽃',0,10,1.15,'twice'],['stagbug','황금뿔장수풍뎅이',1,8,1.15,'charge'],['gorilla','이끼등고릴라',0,36,1.75,'slam'],
  ['sloth','졸린나무늘보',0,10,1.15,'slam'],['piranha','이빨피라냐',1,8,1.15,'twice'],['armadillo','데굴아르마딜로',0,10,1.15,'charge'],['anaconda','보석아나콘다',0,38,1.45,'spit']],
 deep:[['turtle','산호바다거북',1,10,1.15,'pounce'],['lobster','집게바닷가재',0,8,1.15,'twice'],['clam','진주대합',0,10,1.15,'spit'],['shark','망치상어 대장',1,34,1.75,'charge'],
  ['seahorse','산호해마',1,8,1.15,'spit'],['urchin','가시성게',0,10,1.15,'slam'],['otter','조개해달',1,8,1.15,'spit'],['dragonking','심해용왕',1,40,1.65,'charge']],
 desert:[['camel','모래혹낙타',0,10,1.15,'spit'],['cactus','선인장도깨비',0,8,1.15,'twice'],['djinn','회오리정령',1,8,1.15,'slam'],['sphinx','황금스핑크스',0,36,1.75,'slam'],
  ['mummycat','붕대고양이',0,8,1.15,'twice'],['jargecko','항아리도마뱀',0,10,1.15,'spit'],['roller','굴렁쇠똥구리',0,10,1.15,'charge'],['anubis','황금자칼왕',0,38,1.45,'twice']],
 squirrel:[['badger','낙엽오소리',0,8,1.15,'charge'],['raccoon','도토리너구리',0,8,1.15,'spit'],['dragonfly','단풍잠자리',1,8,1.15,'twice'],['bear','꿀단지곰',0,36,1.75,'slam'],
  ['beaver','통나무비버',0,10,1.15,'slam'],['bee','꿀단지벌',1,8,1.15,'twice'],['soldier','도토리병정',0,8,1.15,'charge'],['treant','단풍나무영감',0,40,1.5,'slam']],
 moon:[['starfish','별똥불가사리',1,8,1.15,'slam'],['rover','월면로봇',0,10,1.15,'spit'],['saucer','꼬마비행접시',1,8,1.15,'spit'],['wolf','달그림자늑대',0,34,1.7,'twice'],
  ['moonrabbit','떡방아달토끼',0,8,1.15,'slam'],['cheesemouse','치즈생쥐',0,8,1.15,'charge'],['rocket','꼬마로켓',1,10,1.15,'charge'],['octoking','은하문어대왕',0,40,1.5,'spit']]
} as const satisfies Record<Isle,readonly Row[]>
export type Newcomer=typeof arrivals[Isle][number][0]
/** `worth` sets the miles it leaves, on the same scale of 3 to 12 as ever; `hp` is only how long it lasts. */
export type Wild=Omit<ReturnType<typeof fieldMonster>,'species'|'name'>&{name?:string,species?:FieldSpecies,kind?:Newcomer,worth:number,style:Style,boss?:true}
export const firstSlots=14,slotCount=60
// Which of the eight new kinds stands on each added slot: seven or eight of each small one, one of each boss.
const added=[0,1,2,3,4,5,6,7,0,1,2,4,5,6,1,5, 0,2,4,6,1,5,0,2,4,6,1,5,0,2,4,6,1,5,0,2,4,6,1,5,0,2,4,6,1,5] as const
const styles:Partial<Record<FieldSpecies,Style>>={falcon:'twice',salamander:'charge',firefly:'spit',tortoise:'slam',swallow:'charge',griffin:'twice',jelly:'spit',kirin:'charge',puffin:'charge',walrus:'slam',fritillary:'spit',
 sabre:'twice',toucan:'spit',caiman:'charge',hummer:'twice',mantis:'twice',angler:'charge',crab:'twice',squid:'spit',hermit:'slam',vulture:'charge',cobra:'spit',locust:'twice',pangolin:'charge',pecker:'twice',boar:'charge',glider:'charge',morel:'spit',
 orbit:'spit',lunar:'slam',comet:'charge',crawler:'twice'}
const known=new Map<string,Wild>()
/** Everything the hunt needs to know of the monster on one slot. Slots 0 to 13 keep their first kinds. */
export function wildMonster(id:Region,slot:number):Wild{
 const key=id+'/'+slot,ready=known.get(key);if(ready)return ready
 const made=make(id,slot);known.set(key,made);return made
}
function make(id:Region,slot:number):Wild{
 if(id==='home'||slot<firstSlots){
  const m=fieldMonster(id,slot),small=m.tier==='normal'
  if(id==='home')return {...m,worth:3,style:'pounce'}
  return {...m,hp:small?m.hp===4?10:8:Math.round(m.hp*2.5),worth:small?m.hp+2:Math.min(12,m.hp+2),
   style:m.tier==='chief'?'slam':m.tier==='heavy'?'charge':m.species&&styles[m.species]||(slot%2?'twice':'pounce')}
 }
 const [kind,name,flies,hp,size,style]=arrivals[id][added[slot-firstSlots]??0]!,boss=hp>=30,radius=boss?.75+(size-1)*.85:0
 return {variant:flies,name,kind,hp,size,tempo:boss?.8:1,radius,reach:boss?radius-.55:0,tier:boss?'chief':'normal',worth:boss?12:hp>=10?6:5,style,...(boss?{boss:true as const}:{})}
}
export const newcomerIndex=(slot:number)=>added[slot-firstSlots]
