import type {Region} from '../land/terrain.ts'

// Two aerial and two terrestrial species on patrols that used to repeat.
// These four slots are always present, even when a rare visitor takes slot 3.
const islandSpecies={
 lava:[['falcon','잿불매'],['salamander','불등도롱뇽'],['firefly','불씨반딧불이'],['tortoise','분화구거북']],
 sky:[['swallow','풍향제비'],['griffin','바람깃그리핀'],['jelly','소나기해파리'],['kirin','번개갈기 기린수']],
 ice:[['puffin','빙산퍼핀'],['walrus','빙벽바다코끼리'],['fritillary','서리유리나비'],['sabre','눈보라검치호']],
 amazon:[['toucan','열매큰부리새'],['caiman','늪지악어'],['hummer','꽃창벌새'],['mantis','덩굴사마귀']],
 deep:[['angler','등불아귀'],['crab','산호꽃게'],['squid','리본꼴뚜기'],['hermit','소용돌이소라게']],
 desert:[['vulture','사구독수리'],['cobra','황동코브라'],['locust','모래폭풍메뚜기'],['pangolin','사철천산갑']],
 squirrel:[['pecker','장작딱따구리'],['boar','낙엽멧돼지'],['glider','솔방울날다람쥐'],['morel','그물갓버섯지기']],
 moon:[['orbit','고리눈 파수꾼'],['lunar','초승달 보행자'],['comet','혜성비단잉어'],['crawler','운석등지네']]
} as const satisfies Record<Exclude<Region,'home'>,readonly (readonly [string,string])[]>
export type FieldSpecies=typeof islandSpecies[keyof typeof islandSpecies][number][0]
export function extraSpecies(id:Exclude<Region,'home'>,slot:number){
 const pair=islandSpecies[id][slot-5]
 return pair?{species:pair[0],name:pair[1]}:undefined
}
