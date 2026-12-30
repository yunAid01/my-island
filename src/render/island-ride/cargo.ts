import type {IsleId} from '../../world/travel/station-lines.ts'
import type {islandLocals} from './locals.ts'
import type {ShopCounter} from './life/counter.ts'
import type {LifeKeeper} from './life/keeper.ts'
import type {travelParty} from './party.ts'

type Cargo={v:string,parts:number,size:number}
/** What the island's page finds waiting for it in the window that opened it. */
export type Handover={model:Promise<Blob>,party:ReturnType<typeof travelParty>,locals:ReturnType<typeof islandLocals>,life?:LifeKeeper&{shop:ShopCounter},arrived:()=>void,leave:()=>void,fail:()=>void}
export type Shipment={html:string,model:Blob}
// Page first, then the packed model in parts, for admitted players only.
export async function fetchIsland(ticket:string,id:IsleId,signal:AbortSignal,progress:(part:number)=>void):Promise<Shipment>{
 const ask=async(part:string)=>{
  const reply=await fetch('/api/islands?id='+id+'&part='+part,{headers:{Authorization:'Bearer '+ticket},signal})
  if(reply.status===401)throw Error('다녀온 지 오래됐어요. 게임에 다시 들어오면 출발할 수 있어요.')
  if(!reply.ok||!reply.body)throw Error()
  return reply
 }
 const page=await ask('page'),cargo=JSON.parse(page.headers.get('X-Island-Cargo')??'') as Cargo,html=await page.text()
 let got=0
 const parts=await Promise.all(Array.from({length:cargo.parts},async(_,i)=>{
  const reader=(await ask(i+'&v='+cargo.v)).body!.getReader(),pieces:Uint8Array<ArrayBuffer>[]=[]
  for(;;){const {done,value}=await reader.read();if(done)return pieces;pieces.push(value);got+=value.length;progress(got/cargo.size)}
 }))
 if(got!==cargo.size)throw Error()
 return {html,model:new Blob(parts.flat())}
}
