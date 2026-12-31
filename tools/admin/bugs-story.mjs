// The bug box on the real SQL: a player sends, the owner reads and answers.
export async function bugsStory({own,enter,call,assert}){
 const token=await enter('healing','kyungmin'),other=await enter('dkrc','yejin')
 const send=(message,more={},from=token)=>call('admin',{op:'bug',part:'play',message,place:'꾸익섬 12, -40',...more},{token:from})
 for(const from of [undefined,'f1.healing.kyungmin.x',token.slice(0,-2)+'__'])for(const op of ['bug','my-bugs'])assert.equal((await call('admin',{op,part:'play',message:'안녕하세요'},{token:from})).code,401)
 for(const more of [{part:'x'},{part:'constructor'},{message:' a '},{message:'가'.repeat(501)},{message:7}])assert.equal((await send('화면이 멈췄어요',more)).code,400,JSON.stringify(more))
 const words='낚시하다가\n화면이 <b>멈췄어요</b> '+"'; drop table x;--"
 assert.equal((await send(words)).code,200);assert.equal((await send(words)).code,200)
 assert.equal((await send('친구가 안 보여요',{part:'friends',account:'jinju',world:'dkrc'},other)).code,200)
 let all=(await own('overview')).json().reports;assert.equal(all.length,2)
 assert.deepEqual([all[1].message,all[1].account,all[1].world,all[1].state,all[1].device],[words,'kyungmin','healing','new','휴대폰'])
 assert.deepEqual([all[0].account,all[0].world],['yejin','dkrc'])
 const mine=async()=>(await call('admin',{op:'my-bugs'},{token})).json()
 assert.deepEqual((await mine()).map(r=>r.message),[words])
 for(const [arg,code] of [[{id:all[1].id,state:'x'},400],[{id:'1',state:'fixed'},400],[{id:999999,state:'fixed'},404],[{id:all[1].id,state:'fixed'},200]])assert.equal((await own('bug-state',arg)).code,code)
 assert.equal((await mine())[0].state,'fixed')
 all=(await own('overview')).json().reports;assert.equal(all.at(-1).state,'fixed')
 // Ten an hour for one person; the others are not held up.
 for(let i=0;i<9;i++)assert.equal((await send('문제 '+i)).code,200)
 assert.equal((await send('하나 더')).code,429);assert.equal((await send('친구가 또 안 보여요',{},other)).code,200)
 const log=(await own('log',{kinds:['bug','bug-state']})).json();assert.equal(log.length,13);assert.ok(!JSON.stringify(log).includes('멈췄'))
}
