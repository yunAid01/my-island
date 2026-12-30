import test from 'node:test'
import assert from 'node:assert/strict'
import {fish,record,donate,release} from '../src/world/fishing/catalog/fishing.ts'
import {tankCapacity,transferTank,validTank,validTankFor} from '../src/world/homes/home-tank.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const name=fish[0].name,other=fish[1].name
const fresh=(role=0)=>({version:1,role,home:settlement(null),fish:{},gifts:[],tool:'rod',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
const populate=(state,n=4)=>{for(let i=0;i<n;i++)record(state.fish,name,20+i);return state}
test('a caught fish moves to the private tank and back without changing catch record or donated fish',()=>{
 const s=populate(fresh(),10);assert.ok(donate(s.fish,name));for(let i=0;i<tankCapacity;i++)assert.ok(transferTank(s,'deposit',name))
 assert.equal(s.fish[name].count,1);assert.equal(s.fish[name].total,10);assert.equal(s.fish[name].donated,true);assert.equal(s.homeTank.length,8);assert.equal(transferTank(s,'deposit',name),false);assert.ok(validProfile(s,0))
 assert.ok(release(s.fish,name));assert.ok(transferTank(s,'retrieve',name));assert.equal(s.fish[name].count,1);assert.equal(s.homeTank.length,7);assert.equal(s.fish[name].best,29);assert.ok(validProfile(s,0))
 const backup=structuredClone(s);assert.equal(transferTank(s,'retrieve',other),false);assert.equal(transferTank(s,'deposit',other),false);assert.deepEqual(s,backup)
 while(s.homeTank.length)assert.ok(transferTank(s,'retrieve',name));assert.equal(s.fish[name].count,8);assert.equal(transferTank(s,'retrieve',name),false)
})
test('backward compatible server profile rejects invalid species, tank overflow and holdings that duplicate caught or donated fish',()=>{
 const old=populate(fresh(),2);assert.ok(validProfile(old,0));assert.ok(transferTank(old,'deposit',name));assert.ok(validProfile(old,0))
 for(const tank of [[other],['unknown'],Array(9).fill(name),[name,name]]){const s={...old,homeTank:tank};assert.equal(validProfile(s,0),false)}
 const donated=populate(fresh(),2);donate(donated.fish,name);assert.equal(validProfile({...donated,homeTank:[name]},0),false)
 const sparse=Array(1);sparse.extra=name;assert.equal(validTank(sparse),false);assert.equal(validTankFor([name],{[name]:{count:2,total:2}}),false)
})
test('four authenticated profile envelopes persist independent tank contents and conserved fish counts through reload',async()=>{
 const records=Array.from({length:4},(_,i)=>({revision:1,state:populate(fresh(i%2),5)}));const profiles=[]
 for(let i=0;i<4;i++){const cache=new Map(),store={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},row=records[i]
  const request=async body=>{if(body.op==='load')return structuredClone(row);assert.equal(body.revision,row.revision);assert.ok(validProfile(body.state,i%2));row.state=structuredClone(body.state);row.revision++;return {revision:row.revision}}
  const p=await openProfile(i%2,request,store,()=>{});assert.ok(p.ready());for(let n=0;n<=i;n++)assert.ok(transferTank(p.state,'deposit',name));p.change();await p.flush();profiles.push(await openProfile(i%2,request,store,()=>{}))
 }
 for(let i=0;i<4;i++){assert.equal(profiles[i].state.homeTank.length,i+1);assert.equal(profiles[i].state.fish[name].count,4-i);assert.equal(profiles[i].state.fish[name].total,5)}
})
const pose=role=>({role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,action:'',age:0,wave:false})
test('public owner tank snapshots round trip across all four roles, reveal no catch inventory and reject forged species',()=>{
 for(const owner of [0,1,2,3])for(const visitor of [0,1,2,3].filter(i=>i!==owner)){const p={...pose(owner),homeTank:[name,name]};const wire=JSON.parse(JSON.stringify(publicPose({...p,fish:{secret:123},profile:{secret:true}})));assert.deepEqual(wire,p);assert.deepEqual(readPose(wire,visitor),p);assert.equal(readPose({...p,homeTank:['fake']},visitor),null)}
 assert.ok(!('homeTank' in publicPose({...pose(0),homeTank:Array(9).fill(name)})))
})
