import {addresses} from '../residents/roster/isle-homes.ts'
import {ground} from '../travel/journey.ts'
import {skylineSite,skylineBlocked} from '../sky/skyline.ts'
import {retreatSites,retreatBlocked} from '../travel/retreat-sites.ts'
import type {Region} from '../land/terrain.ts'

const sights={
 home:[22,1,'연못 산책로','잠깐 물가에 서 봐요. 저 건너편으로 돌아가면 수족관이 나와요.'],
 lava:[-6,0,'분화구 남쪽','저 분화구 때문에 북쪽으로 갈 땐 둘레를 따라 걸어야 해요.'],
 sky:[-7,-5,'구름길 갈림길','다리 끝에 섬이 또 있어요. 아래를 보면 발끝이 간질간질하답니다.'],
 ice:[18,-4,'빙하 절벽','여기선 얼음 절벽 너머로 바다가 두 겹으로 보여요.'],
 amazon:[1,0,'밀림의 구름다리','강 한가운데서 다리가 출렁이는 기분을 느껴 봐요.'],
 deep:[2,1,'해저 산책길','여긴 발밑까지 바다예요. 진주를 찾으려다 물고기 친구만 잔뜩 사귀었지요.'],
 desert:[10,8,'오아시스 둔덕','모래 사이에 이런 물빛이 숨어 있을 줄은 몰랐죠?'],
 squirrel:[12,-5,'거목 아래','커다란 나무 둘레로 뿌리가 뻗어 있어요. 다람쥐들의 지름길이래요.'],
 moon:[-2,0,'월석 산책로','여기서 한 번 뛰어 보세요. 평소보다 한참 더 하늘에 머무를 수 있어요.']
} as const

export function tourStops(id:Region,seed:number){
 const homes=addresses(id,seed)
 const monument=id==='home'?null:skylineSite(id,seed)
 const retreat=id==='home'?null:retreatSites(id,seed)
 function free(x:number,z:number){
  return ground(id,seed,x,z)!==null&&!(monument&&skylineBlocked(monument,x,z))&&
   !(retreat&&retreatBlocked(retreat,x,z))&&!homes.some(h=>
   Math.abs(x-h.x)<(id==='home'?2.18:1.85)&&Math.abs(z+1.45-h.z)<(id==='home'?2:1.6))
 }
 function stop(x:number,z:number,name:string,line:string){
  for(let i=0;i<2400;i++){
   const u=x+Math.cos(i*2.4)*Math.sqrt(i)*.75,v=z+Math.sin(i*2.4)*Math.sqrt(i)*.75
   if(free(u,v)&&free(u,v+1))return {x:u,z:v,name,line}
  }
  throw new Error('No landing for '+name)
 }
 const first=homes.reduce((a,b)=>b.z>a.z?b:a)
 if(!monument)return [
  stop(3,28,'남쪽 들판','부두가 한눈에 보이죠? 이 들판을 지나면 이웃들이 사는 마을이에요.'),
  stop(...sights.home),stop(33,-21,'수족관 앞','오늘 잡은 물고기는 수족관에 들여보내 주세요. 다음에 함께 만나러 와요!')
 ]
 const [x,z,name,line]=sights[id]
 return [
  stop(first.x,first.z+1.37,first.name+'의 집 앞',first.name+'의 집이 여기예요. 마을에서 길을 잃었다면 남쪽으로 내려오세요.'),
  stop(x,z,name,line),
  {...monument.goal,name:monument.name+' 앞',
   line:'바로 앞에 보이는 곳이 '+monument.name+'예요. 가까이서 천천히 둘러보세요!'}
 ]
}
