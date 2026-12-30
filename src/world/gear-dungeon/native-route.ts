import {dungeon,type NodeId,type Response} from './routes.ts'
import {runAction,type DungeonRun} from './run.ts'
import type {IslandId} from '../land/islands.ts'
import type {Level} from '../monsters/attack-marks.ts'
const riddles:Record<IslandId,readonly [Response,Response,Response]>={lava:['step','light','wait'],sky:['listen','step','light'],ice:['light','step','wait'],amazon:['step','wait','listen'],deep:['light','step','listen'],desert:['wait','step','listen'],squirrel:['step','listen','wait'],moon:['light','step','listen']}
const hint:Record<Response,string>={step:'바닥의 표식이 길을 가리켜요.',light:'어두운 부분에 숨겨진 문양이 있어요.',listen:'작은 울림이 방향을 알려요.',wait:'잠시 멈추면 움직이는 문양이 맞춰져요.'}
const puzzleIds:readonly NodeId[]=['sun','moon','secret']
export function routePrompt(run:DungeonRun,actor:string){
 const node=dungeon(run.island).nodes.find(n=>n.id===run.positions[actor]);if(!node)return null
 if(node.id==='boss'){
  const cue=dungeon(run.island).cues[run.cue];return cue?{label:cue.signal,answer:cue.response}:null
 }
 const i=puzzleIds.indexOf(node.id)
 if(i<0||run.solved.includes(node.id))return null
 const answer=riddles[run.island][i]!
 return {label:node.puzzle+' · '+hint[answer],answer}
}
export function nativeRouteResponse(run:DungeonRun,actor:string,response:Response){
 const prompt=routePrompt(run,actor)
 if(!prompt||prompt.answer!==response)return null
 return runAction(run,{worldId:run.worldId,actor,revision:run.revision},run.positions[actor]==='boss'?{type:'response',response}:{type:'solve'})
}
export function nativeRouteMove(run:DungeonRun,actor:string,node:NodeId,level:Level){
 if(node==='exit')return null // Exit is granted only by actual arena victory.
 if(level==='상'&&(node==='gate'||node==='boss')&&run.solved.length<3)return null
 return runAction(run,{worldId:run.worldId,actor,revision:run.revision},{type:'go',node})
}
export function routeReady(run:DungeonRun,actor:string,level:Level){
 return run.positions[actor]==='boss'&&run.solved.length>=(level==='상'?3:2)&&run.cue===dungeon(run.island).cues.length
}
// Local native fight progression only; legacy field duel remains exact.
const difficulty:Record<IslandId,readonly [number,number,number,number]>= {lava:[3,.93,1.16,.92],sky:[1,1.17,1.08,.9],ice:[4,.91,1.14,1.03],amazon:[2,1.09,1.12,.96],deep:[2,.98,1.22,.97],desert:[1,1.16,1.04,.86],squirrel:[2,1.05,1.2,.94],moon:[5,1.12,1.25,.92]}
export function nativeDungeonPace(id:IslandId,level:Level){const [hp,pace,span,windup]=difficulty[id],rank=level==='상'?1.35:level==='하'?.7:1;return {extraHp:Math.round(hp*rank),pace,span,windup}}
