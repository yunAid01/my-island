const capacities=Object.freeze({dkrc:5,janghowon:4,healing:4,boksul:2})
import {readPublicBody} from './account-public-pose.mjs'
const uuid='[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const topicRx=new RegExp('^island-member-v2:preview:([a-z]+):([0-4]):([1-9][0-9]{0,15}):'+uuid+'$')
const positive=n=>Number.isSafeInteger(n)&&n>0
// A trusted BACKEND manifest (returned by SQL after verified account session),
// not a manifest sent over the peer broadcast. This draft is not wired to UI.
export function memberTopicReceiver(world,ownSeat,{clock=Date.now}={}){
 const capacity=Object.hasOwn(capacities,world)?capacities[world]:0,serials=new Map(),highWater=new Map()
 let byTopic=new Map(),ownUntil=0
 const drop=()=>{byTopic.clear();serials.clear();ownUntil=0}
 const reject=()=>{drop();return false}
 return {
  install(manifest){
   const now=Math.floor(clock()/1000),next=new Map(),seats=new Set()
   if(!capacity||!Number.isInteger(ownSeat)||ownSeat<0||ownSeat>=capacity||!manifest?.ok||!Array.isArray(manifest.peers)||manifest.peers.length>capacity)return reject()
   for(const p of manifest.peers){
    const m=typeof p?.topic==='string'?topicRx.exec(p.topic):null
    if(!m||m[1]!==world||Number(m[2])!==p.seat||Number(m[3])!==p.generation||!positive(p.generation)||p.seat>=capacity||!positive(p.expires)||p.expires<=now||p.expires>now+20||seats.has(p.seat)||next.has(p.topic))return reject()
    const prior=highWater.get(p.seat)
    if(prior&&(p.generation<prior.generation||p.generation>prior.generation&&prior.expires+2>now||p.generation===prior.generation&&(p.topic!==prior.topic&&prior.expires>now||p.topic===prior.topic&&(p.expires<prior.expires||prior.retired&&p.expires<=prior.expires))))return reject()
    seats.add(p.seat);next.set(p.topic,Object.freeze({topic:p.topic,seat:p.seat,generation:p.generation,expires:p.expires}))
   }
   const self=next.get(manifest.writeTopic)
   if(!self||self.seat!==ownSeat||self.expires<ownUntil)return reject()
   for(const id of serials.keys())if(!next.has(id))serials.delete(id)
   for(const [seat,prior] of highWater)if(!seats.has(seat))highWater.set(seat,{...prior,retired:true})
   for(const p of next.values())highWater.set(p.seat,p)
   byTopic=next;ownUntil=self.expires;return true
  },
  acceptHint(providerTopic,serial){
   const now=Math.floor(clock()/1000),p=byTopic.get(providerTopic)
   if(now>=ownUntil||!p||now>=p.expires||p.seat===ownSeat||!positive(serial)||serial<=(serials.get(providerTopic)??0))return false
   serials.set(providerTopic,serial);return true
  },
  receive(providerTopic,packet){
   const now=Math.floor(clock()/1000),p=byTopic.get(providerTopic)
   if(now>=ownUntil||!p||now>=p.expires||p.seat===ownSeat||!packet||Object.getPrototypeOf(packet)!==Object.prototype||Object.keys(packet).length!==2||!Object.hasOwn(packet,'serial')||!Object.hasOwn(packet,'body')||!positive(packet.serial)||packet.serial<=(serials.get(providerTopic)??0))return null
   const body=readPublicBody(packet.body);if(!body)return null
   serials.set(providerTopic,packet.serial)
   return {role:p.seat,generation:p.generation,serial:packet.serial,body}
  },
  clear(){drop();highWater.clear()}
 }
}
