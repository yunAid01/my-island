import type {newTown} from '../render/new-town.ts'
import type {TownKey} from '../world/new-town.ts'
type Town=ReturnType<typeof newTown>
export function townRoom(context:Parameters<typeof newTown>[0]){
 context.petTeam.bindRack(()=>context.state().petRack)
 let ready:Town|undefined,loading:Promise<Town>|undefined
 function load(){return loading??=import('../render/new-town.ts').then(m=>ready=m.newTown(context)).catch(e=>{loading=undefined;throw e})}
 return {ready:()=>ready,scene:(key:TownKey)=>ready?.scene(key),use(run:()=>void){void load().then(run).catch(()=>context.notice('시설을 불러오지 못했어. 다시 시도해 줘.'))}}
}
