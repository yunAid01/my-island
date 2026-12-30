import {skylineSite} from '../sky/skyline.ts'
import {plazaTree} from '../land/walk.ts'
import {walkingGround} from '../travel/journey.ts'
import type {Region} from '../land/terrain.ts'

export type LandmarkEpisode={id:Region,name:string,title:string,inscription:string,story:string,reflection:string}
// A different kind of discovery from the resident chronicles: these are
// independent places, not extra quest clues or unlock requirements.
export const landmarkEpisodes:Record<Region,LandmarkEpisode>={
 home:{id:'home',name:'광장 나무',title:'남겨 둔 나무 아래 자리',inscription:'먼저 도착한 사람이 기다려 주는 곳.',
  story:'마을이 처음 생겼을 때, 주민들은 이 나무 그늘에 각자의 짐을 내려놓고 서로의 집 짓는 일을 도왔다. 한 주민이 떠난 뒤에도 그가 앉던 자리를 비워 두었다. 언제든 돌아올 수 있는 마을이라는 뜻이었다.',reflection:'누군가와 나란히 이 그늘에 앉아 보자. 꼭 무언가를 해야만 좋은 하루가 되는 건 아니다.'},
 lava:{id:'lava',name:'불사조 제단',title:'다 타고 남은 것은',inscription:'불은 기억을 없애지 않는다.',
  story:'오래전 화산이 마을의 첫 공방을 삼키자 장인은 망가진 도구를 하나도 버리지 않았다. 검게 식은 금속을 모아 불사조의 날개를 만들었다. 날개의 울퉁불퉁한 자국마다 먼저 손을 내민 친구의 이름을 새겼다.',reflection:'붉은 돌과 날개를 바라보면 상처가 실패의 증거만은 아니라는 걸 알 수 있다.'},
 sky:{id:'sky',name:'천상의 하프',title:'바람을 기다리는 악기',inscription:'가장 먼 소리는 가장 조용한 줄에서 난다.',
  story:'한 정원사는 멀리 떠난 벗에게 말을 전하고 싶어 거대한 하프를 세웠다. 힘껏 줄을 튕겨도 소리는 멀리 가지 않았다. 결국 바람이 불 때까지 기다렸고, 저절로 떨리는 줄에서 벗의 안부를 들은 듯해 미소 지었다.',reflection:'바람이 부는 날 천상의 하프 앞에 서 보자. 조바심 대신 기다리는 마음을 배울 수 있는 곳이다.'},
 ice:{id:'ice',name:'서리 왕관성',title:'왕관을 내려놓은 날',inscription:'가장 따뜻한 방은 언제나 문이 열려 있다.',
  story:'긴 겨울 동안 성의 주인은 보석을 모으기보다 마을 사람들이 난로 곁에서 쉴 수 있게 했다. 눈에 갇힌 여행자까지 불러들인 마지막 밤, 왕관은 얼어붙었지만 사람들은 밤새 서로의 이야기를 들으며 추위를 견뎠다.',reflection:'서리빛 첨탑을 바라보자. 풍요로운 섬은 가진 것이 많은 섬보다 나눌 자리가 많은 섬일지도 모른다.'},
 amazon:{id:'amazon',name:'비취 폭포 신전',title:'물이 길을 기억하는 법',inscription:'길을 잃어도 물소리를 따라 돌아오라.',
  story:'정글의 어린 탐험가가 돌아오지 않은 날, 주민들은 나무를 베어 길을 넓히는 대신 폭포 둘레에 작은 돌표지를 세웠다. 탐험가는 물소리를 따라 무사히 돌아왔다. 비취 신전은 숲을 이기려 하지 않고 숲과 함께 살아가는 약속이 되었다.',reflection:'흐르는 물과 오래된 돌 사이에서 서둘러 길을 내는 것보다 이미 있는 길을 찾는 방법을 생각해 보자.'},
 deep:{id:'deep',name:'거대 진주조개',title:'바다에 묻지 않은 편지',inscription:'한 알의 진주는 오래 간직한 마음이다.',
  story:'잠수부가 친구에게 전하지 못한 편지를 품고 바다로 들어갔다. 조개 곁에서 편지를 펼쳤지만 물속에서 읽을 수 없었다. 그는 물 위로 다시 올라가 직접 안부를 전했고, 그날 이후 조개 앞에는 말로 전하지 못한 마음을 잠시 떠올리는 사람들이 찾아왔다.',reflection:'조개가 품은 빛을 바라보며 아직 전하지 못한 고마운 말을 떠올려 보자.'},
 desert:{id:'desert',name:'태양의 문',title:'그늘을 나누는 문',inscription:'누구나 해가 질 때까지 쉬어 갈 수 있다.',
  story:'사막을 건너던 두 여행자는 마지막 물병을 두고 말다툼했다. 그러나 한 사람이 쓰러지자 다른 사람이 물을 내어 주었다. 훗날 두 사람이 세운 문은 해가 가장 뜨거운 시간에 긴 그늘을 드리워, 낯선 사람도 함께 쉴 수 있는 약속의 장소가 되었다.',reflection:'태양의 문이 만드는 넓은 그늘 아래, 지나가는 누구에게나 먼저 안부를 건네 보는 건 어떨까.'},
 squirrel:{id:'squirrel',name:'도토리 시계탑',title:'늦어도 괜찮은 시간',inscription:'함께 돌아오는 시간은 늦지 않다.',
  story:'도토리 배달부는 시계탑이 울리기 전에 모든 집을 돌겠다고 늘 달렸다. 어느 겨울 눈길에 넘어진 친구를 만나자 그는 배달을 멈추고 함께 걸었다. 그날 마을은 시계탑의 종을 늦게 울렸다. 기다리는 사람도 함께 시간을 만들 수 있다는 걸 배웠다.',reflection:'시계탑의 꼭대기를 바라보며 오늘은 조금 느리게 걸어 보자.'},
 moon:{id:'moon',name:'초승달 천문대',title:'지지 않는 별을 찾는 밤',inscription:'보이지 않는 별도 사라진 것은 아니다.',
  story:'천문대를 지키던 주민이 세상을 떠나자 어린 관측자는 망원경을 덮어 두었다. 한밤중 구름이 걷히고 초승달 옆에서 익숙한 별 하나를 발견했다. 별빛은 오래전 출발해 이제 도착한 것이었다. 그는 다시 관측 기록을 펼쳐, 기다려 준 사람들의 이름을 적었다.',reflection:'초승달과 먼 하늘을 한동안 바라보자. 남겨진 기억도 새로운 하루를 비출 수 있다.'}
}
type Point={x:number,z:number}
export function landmarkApproach(id:Region,seed:number):Point{
 return id==='home'?{x:plazaTree.x,z:plazaTree.z+2.35}:skylineSite(id,seed).goal
}
export function landmarkEpisodeAt(id:Region,seed:number,p:Point){
 const goal=landmarkApproach(id,seed)
 return Math.hypot(goal.x-p.x,goal.z-p.z)<=2.35&&walkingGround(id,seed,p.x,p.z)!==null?landmarkEpisodes[id]:undefined
}
export function readLandmarkJournal(raw:string|null):Region[]{
 try{const items=JSON.parse(raw??'null');if(Array.isArray(items))return [...new Set(items.filter((id):id is Region=>typeof id==='string'&&Object.hasOwn(landmarkEpisodes,id)))]}catch{}
 return []
}
