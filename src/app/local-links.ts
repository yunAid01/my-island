import { type Context,type State } from './local-workshop-save.ts'
import { seatRole } from '../render/online/island-storage.ts'
import { cost } from '../world/construction/catalog.ts'
import { linkSurvey,planPath,planFence,planBridge,bridgeFloor,type Point } from '../world/vehicles/custom-links.ts'
import { capePermission } from './local-content-state.ts'
export function localLinks(c:Context,read:()=>State,save:(s:State)=>boolean,transact:(s:State,delta:ReturnType<typeof cost>,sign:number)=>boolean,onHome:()=>boolean,say:(msg:string)=>void,style:HTMLSelectElement,capeSurface:(zone:'route')=>{blocked:(x:number,z:number)=>boolean},rebuild:()=>void){
 let marks:Point[]=[]
 function mark(){if(!onHome())return;const p=c.player().position;if(marks.length<8)marks.push({x:p.x,z:p.z});say('경유점 '+marks.length+'개 · 닫고 다음 지점까지 걸어가세요')}
 function link(fence:boolean){if(!onHome())return;const survey=linkSurvey('home',c.seed(),capeSurface('route').blocked)
  if(fence){const plan=planFence(survey,marks);if(!plan||read().fences.length>=8)return say('구배·기둥·기존 통로를 확인하세요');if(save({...read(),fences:[...read().fences,plan]})){marks=[];rebuild();say('울타리를 연결했어요')}}
  else{const result=planPath(survey,marks,1.2,style.value as 'stone'|'brick'|'timber');if(!result.ok||read().paths.length>=8)return say('경사·물·기존 길을 확인하세요');if(save({...read(),paths:[...read().paths,result.plan]})){marks=[];rebuild();say('길을 놓았어요')}}
 }
 function bridge(){
  if(!onHome()||marks.length!==2||read().bridges.length>=8)return say('다리의 양쪽 마른 둑 두 곳만 기록하세요')
  const survey=linkSurvey('home',c.seed(),(x,z)=>!capePermission(seatRole(c.active()),'route',x,z)||c.blocked(x,z)||read().bridges.some(p=>bridgeFloor(p,x,z)!==null))
  const result=planBridge(survey,marks[0]!,marks[1]!,1.5,style.value as 'stone'|'brick'|'timber')
  if(!result.ok)return say('다리 둑·수심·경사·통로를 다시 확인하세요')
  const len=result.plan.stations.at(-1)!.distance,price=cost(Math.ceil(len*2),0,Math.ceil(len),15)
  if(transact({...read(),bridges:[...read().bridges,result.plan]},price,-1)){marks=[];rebuild();say('다리가 놓였어요. 방향키로 건너갈 수 있어요')}
 }
 return {mark,link,bridge,clearMarks:()=>{marks=[]}}
}
