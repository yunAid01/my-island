// Byte lengths are measured by local JSON serialization of representative
// valid wire shapes, NOT full HTTPS/provider billing measurements.
const epoch=1798372800000,uuid='00000000-0000-4000-8000-000000000000'
export function representativeLengths(capacity,events=false){
 const body={zone:'home',seed:0,x:12.123456789,y:1.123456789,z:34.123456789,yaw:1.23456789,wave:false,action:'',age:0}
 const peers=Array.from({length:capacity-1},(_,i)=>({role:i+1,generation:1234,serial:123456,body}))
 const farmField={revision:12345,plots:Array.from({length:4},()=>({crop:1,watered:epoch,dug:true})),phases:[2,2,2,2],now:epoch}
 const farmEvents=events?peers.map(p=>({role:p.role,generation:p.generation,revision:12345,serial:p.serial,action:'harvest',crop:1,ageMs:1000})):[]
 const client={worldId:'janghowon',role:0,generation:1234,capacity,until:epoch+2000,peers,farmField,farmEvents}
 const rpc={identity:{accountId:uuid,worldId:'janghowon',role:0,nonce:uuid,generation:1234},capacity,until:epoch+2000,
 peers:peers.map(p=>({role:p.role,generation:p.generation,serial:p.serial,at:epoch-1500,until:epoch+45000,point:{region:'home',seed:0,x:body.x,y:body.y,z:body.z,yaw:body.yaw}})),farmEvents,farmField:{revision:farmField.revision,plots:farmField.plots}}
 return {client:Buffer.byteLength(JSON.stringify(client)),rpc:Buffer.byteLength(JSON.stringify(rpc))}
}
export function estimate(capacities,{hours=1,visible=1,moving=0,readMs=1100,events=false}={}){
 const players=capacities.reduce((n,c)=>n+c,0),seconds=hours*3600
 const reads=players*seconds*visible*1000/readMs,renewals=players*seconds/8,batches=players*seconds*visible*moving/3
 let clientBytes=0,rpcBytes=0
 for(const c of capacities){const n=c*seconds*visible*1000/readMs,len=representativeLengths(c,events);clientBytes+=n*len.client;rpcBytes+=n*len.rpc}
 return {players,reads:Math.round(reads),renewals:Math.round(renewals),batches:Math.round(batches),calls:Math.round(reads+renewals+batches),clientBytes:Math.round(clientBytes),rpcBytes:Math.round(rpcBytes)}
}
if(process.argv[1]?.endsWith('/estimate.mjs'))for(const capacities of [[2],[5],[5,4,4,2]])for(const [scenario,options] of [['idle-visible',{}],['all-moving',{moving:1,events:true}],['mixed',{visible:.75,moving:.25}],['hidden',{visible:0}],['idle-hint-unwired',{readMs:1500}]])console.log(JSON.stringify({capacities,scenario,...estimate(capacities,options)}))
