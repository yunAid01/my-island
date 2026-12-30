import type {IslandId} from '../land/islands.ts'
import {dungeon,type NodeId,type Response} from './routes.ts'
export type DungeonRun={worldId:string,island:IslandId,members:readonly string[],revision:number,positions:Readonly<Record<string,NodeId>>,solved:readonly NodeId[],discoveries:readonly NodeId[],cue:number,complete:boolean}
type Input={worldId:string,actor:string,revision:number}
type Task={type:'go',node:NodeId}|{type:'solve'}|{type:'response',response:Response}|{type:'retreat'}
export const requiredClues=(players:number)=>players===1?2:3
export function createRun(worldId:string,island:IslandId,members:readonly string[]):DungeonRun {
 if(!worldId||members.length<1||members.length>5||new Set(members).size!==members.length)throw new RangeError('One to five unique players')
 dungeon(island)
 return {worldId,island,members:[...members],revision:0,positions:Object.fromEntries(members.map(p=>[p,'entry'])),solved:[],discoveries:[],cue:0,complete:false}
}
export function runAction(r:DungeonRun,input:Input,task:Task):DungeonRun|null {
 if(r.worldId!==input.worldId||r.revision!==input.revision||!r.members.includes(input.actor)||r.complete)return null
 const d=dungeon(r.island),at=r.positions[input.actor],node=d.nodes.find(n=>n.id===at)
 if(!node)return null
 const set=(p:Partial<DungeonRun>):DungeonRun=>({...r,...p,revision:r.revision+1})
 if(task.type==='retreat')return set({positions:{...r.positions,[input.actor]:'entry'}})
 if(task.type==='go'){
  if(!node.neighbors.includes(task.node))return null
  if(['gate','boss'].includes(task.node)&&r.solved.length<requiredClues(r.members.length))return null
  if(task.node==='exit'&&r.cue!==d.cues.length)return null
  return set({positions:{...r.positions,[input.actor]:task.node},discoveries:r.discoveries.includes(task.node)?r.discoveries:[...r.discoveries,task.node],complete:task.node==='exit'})
 }
 if(task.type==='solve'){
  if(!node.puzzle||r.solved.includes(node.id))return null
  return set({solved:[...r.solved,node.id]})
 }
 if(task.type==='response'){
  const cue=d.cues[r.cue]
  if(node.id!=='boss'||!cue||cue.response!==task.response)return null
  return set({cue:r.cue+1})
 }
 return null
}
