import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {cost,houseDuration} from '../../../src/world/construction/catalog.ts'
import {command,target,progress} from '../../../src/world/construction/project.ts'
import {editPlacement,recoverPlacement,validatePlacement,fenceDraft} from '../../../src/world/construction/placement.ts'
import {homeAction,moveFish} from '../../../src/world/construction/home.ts'
const board=()=>({worldId:'dkrc',revision:0,members:['a','b','c','d','e'],wallets:Object.fromEntries(['a','b','c','d','e'].map(id=>[id,cost(100,100,100,1000)])),reserved:[],history:[]})
const call=(b,actor,cmd,now=1000)=>command(b,{worldId:'dkrc',actor,revision:b.revision,now},cmd)
test('majority of five, role, normalized funding, exact delta, replay and cross-world rejection',()=>{
 let b=board();b=call(b,'a',{type:'propose',id:'one',kind:'cafe',site:'shore'})
 a.equal(b.project.phase,'voting')
 b=call(b,'b',{type:'vote',vote:'yes'});a.equal(b.project.phase,'voting')
 b=call(b,'c',{type:'vote',vote:'yes'});a.equal(b.project.phase,'funding')
 b=call(b,'d',{type:'role',material:'iron'});a.equal(b.project.roles.d,'iron')
 const old=b
 b=call(b,'d',{type:'donate',material:'iron',amount:2})
 a.equal(b.wallets.d.iron,98);a.equal(b.project.funded.iron,2)
 a.equal(command(b,{worldId:'dkrc',actor:'d',revision:old.revision,now:1000},{type:'donate',material:'iron',amount:2}),null)
 a.equal(command(b,{worldId:'healing',actor:'d',revision:b.revision,now:1000},{type:'donate',material:'iron',amount:2}),null)
 a.equal(call(b,'a',{type:'donate',material:'wood',amount:10000}),null)
 const required=target(b,'cafe')
 for(const k of ['wood','iron','stone','miles'])b=call(b,'a',{type:'donate',material:k,amount:required[k]-b.project.funded[k]})
 a.equal(b.project.phase,'building');a.equal(progress(b.project,1000),0)
 a.equal(call(b,'a',{type:'finish'},b.project.finishedAt-1),null)
 b=call(b,'a',{type:'finish'},b.project.finishedAt);a.equal(b.project.phase,'complete')
 a.equal(call(b,'a',{type:'finish'},b.project.finishedAt),null);a.deepEqual(b.reserved,['shore'])
 a.equal(call(b,'a',{type:'propose',id:'two',kind:'cafe',site:'shore'}),null)
})
test('cancel refunds each contributor and rejects double refund',()=>{
 let b=board();b=call(b,'a',{type:'propose',id:'one',kind:'deck',site:'shore'})
 b=call(b,'b',{type:'vote',vote:'yes'});b=call(b,'c',{type:'vote',vote:'yes'})
 b=call(b,'b',{type:'donate',material:'wood',amount:5})
 a.equal(call(b,'b',{type:'cancel'}),null)
 b=call(b,'a',{type:'cancel'});a.equal(b.wallets.b.wood,100);a.equal(call(b,'a',{type:'cancel'}),null)
})
const yard={bounds:{x:0,z:0,w:20,d:20,yaw:0},clear:[{x:0,z:0,w:2,d:20,yaw:0}],heightAt:(x,z)=>z>8?null:x>6?.4:0,water:-.2}
test('free placement supports inventory conservation, rotation, protected path, and recovers items once',()=>{
 const state={placed:[],stock:{bench:1}}
 const draft={id:'bench1',kind:'bench',x:3.18,z:1.27,yaw:.3}
 const s=editPlacement(state,yard,draft);a(s);a.equal(s.placed[0].x,3.18);a.equal(s.stock.bench,0)
 a.equal(editPlacement(s,yard,{...draft,id:'bench2',z:4}),null)
 a.equal(editPlacement(s,yard,{...draft,x:0}),null)
 a.equal(validatePlacement(yard,s.placed,{...draft,id:'collision'}),null)
 a.equal(validatePlacement(yard,[],{...draft,x:6}),null)
 a.equal(validatePlacement(yard,[],{...draft,z:9}),null)
 const moved=editPlacement(s,yard,{...draft,x:4.1,z:4.1},.5);a.equal(moved.placed[0].x,4);a.equal(moved.stock.bench,0)
 const recovered=recoverPlacement(moved,'bench1');a.equal(recovered.stock.bench,1);a.equal(recoverPlacement(recovered,'bench1'),null)
 a(validatePlacement(yard,[],{id:'dock',kind:'dock',x:3,z:8,yaw:0}))
 a.equal(fenceDraft('f',[{x:2,z:0},{x:5,z:0}]).length,3)
})
test('house durations, owner/world guard, immutable completion and fish uniqueness',()=>{
 let h={worldId:'dkrc',owner:'a',level:0,paint:0xffe6c3,balance:1000,revision:0}
 const act=(h,action,now)=>homeAction(h,{worldId:'dkrc',actor:'a',revision:h.revision,now},action)
 for(const level of [1,2,3]){
  h=act(h,{type:'upgrade'},1000);a.equal(h.job.finishedAt,1000+houseDuration[level])
  a.equal(act(h,{type:'upgrade'},1001),null)
  a.equal(act(h,{type:'finish'},h.job.finishedAt-1),null)
  h=act(h,{type:'finish'},h.job.finishedAt);a.equal(h.level,level)
 }
 a.equal(act(h,{type:'upgrade'},2000),null)
 const f={worldId:'dkrc',revision:0,fish:[{id:'f1',species:'carp',owner:'a',location:'bag'}]}
 const input={actor:'b',worldId:'dkrc',revision:0,now:1}
 a.equal(moveFish(f,input,'f1','personal'),null)
 const personal=moveFish(f,{...input,actor:'a'},'f1','personal');a.equal(personal.fish[0].location,'personal')
 a.equal(moveFish(personal,{...input,actor:'a'},'f1','public'),null)
 const donated=moveFish(personal,{...input,actor:'a',revision:1},'f1','public')
 a.equal(moveFish(donated,{...input,actor:'a',revision:2},'f1','bag'),null)
})
