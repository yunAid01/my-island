// Real login HTTP, disposable SQL, WebSocket and client session controller for
// every seat of one world. No browser, GPU, hosted provider or production data.
import assert from 'node:assert/strict'
import {passwordFixture} from '../account-private-entry/db.mjs'
import {prepareLaunch} from '../account-launch/exercise.mjs'
import {serve} from './host.mjs'
import {prepareConnection} from '../../../src/app/session/account-scene-preview.ts'
import {hintRenderNetwork} from '../../../src/app/session/account-hint-render-network.ts'
import {accountPeerReader} from '../../../src/app/network/account-peer-reader.mjs'
import {pause,until} from './browser-login.mjs'

if(process.env.VERCEL_ENV||process.env.VERCEL||process.env.NODE_ENV==='production')throw Error('Local proof only')
const groups={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
const id=process.argv[3],seats=groups[id],n=seats.length
const f=await passwordFixture(process.argv[2],{peerPilot:true,checkpointPilot:true,realtimePilot:true,
 quotaPilot:true,serverHintPilot:true,launchPilot:prepareLaunch})
await f.quotaPreset('voyage'+n);await f.serverHintGate(true)
const host=await serve(f,{play:true}),failures=[],started=Date.now()
globalThis.location={hostname:'127.0.0.1'}
const http=(path,init)=>fetch(host.url+path,init)
const direct=globalThis.fetch
globalThis.fetch=(path,init)=>direct(typeof path==='string'&&path.startsWith('/')?host.url+path:path,init)
const post=(body,token)=>http('/api/world',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)})
async function enter(i){
 const {login:loginId,password}=f.credentials[i]
 const reply=await post({op:'account-login',worldId:id,loginId,password})
 assert.equal(reply.status,200)
 const ticket=await reply.json(),p={i,ticket,peers:null,failed:false}
 const {connection,renew,hintPort}=await prepareConnection(null,ticket,async()=>{},{miles:2000})
 let lease=connection.lease
 const active=()=>!p.closed&&lease.until>Date.now()
 // The same bounded allowance as the normal-screen voyage check.
 Object.assign(connection.hintConnection.limits,{reads:120,grants:16,renewals:10,received:100})
 p.net=await hintRenderNetwork({ticket,connection:connection.hintConnection,lease:()=>lease,active,
  reader:accountPeerReader(ticket,{lease:()=>active()?lease:null}),
  port:{...hintPort,openSocket:()=>new WebSocket(host.url.replace('http','ws')+'/realtime/v1/websocket'),observeFailure:v=>failures.push(i+':'+v)},
  renew:async()=>{lease=await renew();return true},onSnapshot:s=>{if(s)p.peers=s.peers.map(v=>v.role).sort()},onFailure:()=>{p.failed=true}})
 const from=Date.now()
 assert.equal(await p.net.start(),true,'seat '+ticket.role+' '+failures)
 p.waited=Date.now()-from
 p.timer=setInterval(()=>void p.net.tick(),250)
 return p
}
const leave=async p=>{
 p.closed=true;clearInterval(p.timer);p.net.stop()
 assert.equal((await post({op:'account-release'},p.ticket.token)).status,200)
}
const full=list=>()=>list.every(p=>p.net.ready()&&p.peers?.length===list.length-1)
let players=[]
try{
 players=await Promise.all(seats.map(enter))
 assert.deepEqual(players.map(p=>p.ticket.role),seats.map((_,seat)=>seat))
 await until(full(players),22000)
 host.socket.dropAll()
 await pause(300);await until(full(players),9000)
 const back=players.pop()
 await leave(back)
 const again=await enter(back.i)
 assert.ok(again.waited>5000&&again.waited<27000,'quarantine '+again.waited)
 assert.ok(again.ticket.generation>back.ticket.generation)
 players.push(again)
 await until(full(players),22000)
 assert.deepEqual(failures,[]);assert.ok(players.every(p=>!p.failed))
 console.log('PASS',id,n,'joint entry, socket loss, re-entry after',Math.round(again.waited/1000)+'s','total',Math.round((Date.now()-started)/1000)+'s')
}catch(e){
 console.error('FAIL',id,e.message,failures,players.map(p=>[p.ticket.role,p.peers,p.net.ready()]),host.socket.stats);process.exitCode=1
}finally{
 for(const p of players){clearInterval(p.timer);p.net.stop()}
 await host.close();await f.close()
}
