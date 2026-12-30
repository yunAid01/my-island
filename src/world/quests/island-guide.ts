import {islands} from '../land/islands.ts'
import type {Region} from '../land/terrain.ts'

// Every island's harbor guide is a round loaf cat. Name and coat change with
// the island; the walking tour and the job stay the same.
export type Fur='calico'|'black'|'white'|'grey'|'orange'|'tuxedo'|'cream'|'blue'|'tabby'
export const guides:Readonly<Record<Region,{name:string,fur:Fur}>>={
 home:{name:'보리',fur:'calico'},
 lava:{name:'숯냥',fur:'black'},
 ice:{name:'눈송',fur:'white'},
 sky:{name:'구름',fur:'grey'},
 amazon:{name:'귤이',fur:'orange'},
 deep:{name:'물방',fur:'tuxedo'},
 desert:{name:'모래',fur:'cream'},
 moon:{name:'달냥',fur:'blue'},
 squirrel:{name:'도토',fur:'tabby'}
}
// Pick the particle that fits the last syllable.
export function josa(word:string,withFinal:string,withoutFinal:string){
 const code=word.charCodeAt(word.length-1)-0xac00
 return word+(code>=0&&code<11172&&code%28!==0?withFinal:withoutFinal)
}
// Small talk about the island itself. Home has its own stories.
export function guideTips(id:Region):readonly string[]{
 if(id==='home')return []
 const {landmark,sites,fish,ride}=islands[id]
 return [
  `${josa(landmark,'은','는')} 이 섬의 자랑이에요. 꼭 보고 가세요!`,
  `처음이라면 ${josa(sites[0],'과','와')} ${sites[1]}부터 둘러보는 걸 추천해요.`,
  `이 근처 물에서는 ${josa(fish[0],'이','가')} 자주 잡힌대요. 저는 구경만 해요. 정말이에요.`,
  `${josa(ride,'을','를')} 보면 손을 흔들어 주세요. 반가워할 거예요.`
 ]
}
