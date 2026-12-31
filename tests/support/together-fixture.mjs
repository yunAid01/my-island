import assert from 'node:assert/strict'
import {together} from '../../src/render/people/together.ts'
import {partyFare} from '../../src/world/travel/travel-fares.ts'

export function group(count,legacy=false,paid=false){
 const clients=[]
 const local=role=>{
  const title={},message={},yes={},no={},nav={style:{}}
  const dialog={open:false,showModal(){this.open=true},close(){this.open=false},
   querySelector:q=>q==='b'?title:q==='p'?message:yes,querySelectorAll:()=>[yes,no]}
  globalThis.document={createElement:()=>dialog,body:{append(){}},getElementById:()=>nav}
  const state={role,dialog,title,message,choice:yes,zone:'home',walking:false,eligible:true,
   online:true,miles:50,locked:false,sailed:0,walks:0,canceled:0,yes:()=>yes.onclick(),no:()=>no.onclick()}
  function others(){
   return clients.filter(c=>c!==state&&c.online).map(c=>({
    role:c.role,avatar:c.avatar,zone:c.zone,trip:c.override??c.link.packet()
   }))
  }
  const args=[()=>others()[0]??null,()=>state.eligible,(i,v,arrive)=>{
   assert.deepEqual([i,v],[3,17])
   state.walks++
   state.walking=true
   state.arrive=()=>{state.walking=false;arrive()}
  },()=>state.walking,()=>{state.walking=false;state.canceled++},passengers=>{
   state.passengers=passengers
   state.sailed++;state.zone='travel'
  },()=>{}]
  const fare=paid?partyFare(()=>state,()=>state.locked):undefined
  state.link=together(...args,...(legacy?[]:[role,others,undefined,fare]))
  clients.push(state)
 }
 for(let i=0;i<count;i++)local(i)
 const tick=(n=2)=>{for(let i=0;i<n;i++)for(const c of clients)if(c.online)c.link.tick()}
 return {clients,tick}
}

