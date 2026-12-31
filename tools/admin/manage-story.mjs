// The database view, the log and every change, on the real SQL.
export async function manageStory({own,enter,load,save,call,assert,passwords}){
 const read=async(op,more)=>{const r=await own(op,more);assert.equal(r.code,200,op+' '+JSON.stringify(more));return r.json()}
 const tables=await read('tables'),names=tables.map(t=>t.name)
 for(const name of ['docs','members','attempts','events','changes','old'])assert.ok(names.includes(name),name)
 let seen=''
 for(const {name,rows} of tables){const r=await read('rows',{table:name});assert.equal(r.total,rows,name);seen+=JSON.stringify(r)}
 for(const hidden of ['salt','hash','session','편지',passwords.jinju,'"state"'])assert.ok(!seen.includes(hidden),hidden)
 assert.equal((await own('rows',{table:'accounts'})).code,400);assert.equal((await own('rows',{table:"docs' or 1=1"})).code,400)
 assert.equal((await read('rows',{table:'docs',find:"healing/jinju"})).total,1);assert.equal((await read('rows',{table:'docs',find:"%'; drop"})).total,0)
 const letters=(await read('rows',{table:'docs',find:'mail-'})).rows[0],shut=await read('doc',{id:letters.id});assert.equal(shut.private,true);assert.equal(shut.state,null)

 // A change: exact revision, same kind of value, only what the game can open, and the old game ends.
 const id='e/healing/jinju',play=await enter('healing','jinju'),before=await read('doc',{id}),edit=(changes,revision=before.revision)=>own('edit',{id,revision,changes})
 assert.equal((await edit([{path:['home','miles'],value:'9'}])).code,400);assert.equal((await edit([{path:['home','nothing'],value:9}])).code,400)
 assert.equal((await edit([{path:['home','miles'],value:-5}])).code,422);assert.equal((await edit([{path:['home','miles'],value:9}],1)).code,409)
 assert.equal((await own('edit',{id:'w/healing/mail-0',revision:1,changes:[{path:['letters'],value:1}]})).code,400)
 assert.equal((await load(play)).revision,before.revision)
 assert.equal((await edit([{path:['home','miles'],value:777},{path:['home','wood'],value:5}])).code,200)
 assert.equal((await save(play,{revision:before.revision+1,state:before.state})).code,409)
 const changed=await load(await enter('healing','jinju'));assert.equal(changed.state.home.miles,777);assert.equal(changed.state.home.wood,5)
 const phrase='힐링 월드 진주',last=async()=>(await read('rows',{table:'changes'})).rows[0]
 const first=await last();assert.equal(first.what,'edit');assert.match(first.detail,/home\.miles → 777/)
 assert.equal((await own('undo',{change:first.id,phrase:'진주'})).code,400)
 assert.equal((await own('undo',{change:first.id,phrase})).code,200);assert.equal((await load(await enter('healing','jinju'))).state.home.miles,before.state.home.miles)
 // Starting over, and taking it back.
 const now=await read('doc',{id});assert.equal((await own('reset',{id,revision:now.revision,phrase:'x'})).code,400);assert.equal((await own('reset',{id,revision:now.revision,phrase})).code,200)
 assert.equal((await own('doc',{id})).code,404)
 const wiped=await last();assert.equal(wiped.what,'reset');assert.equal((await own('undo',{change:wiped.id,phrase})).code,200)
 assert.equal((await load(await enter('healing','jinju'))).state.home.miles,before.state.home.miles)
 await own('reset',{id,revision:(await read('doc',{id})).revision,phrase});assert.equal((await load(await enter('healing','jinju'))).state.home.miles,2000)
 assert.equal((await own('undo',{change:(await last()).id,phrase})).code,200)
 // Ending a visit and opening a locked name.
 const visit=await enter('healing','kyungmin');assert.equal((await own('kick',{account:'kyungmin'})).code,200);assert.equal((await call('world',{op:'renew'},{token:visit})).code,409);assert.equal((await own('kick',{account:'kyungmin'})).code,404)
 for(let i=0;i<21;i++)await call('game',{login:'kyungmin',password:'wrong-password-12345'},{headers:{'x-island-world':'healing'}})
 assert.equal((await call('game',{login:'kyungmin',password:passwords.kyungmin},{headers:{'x-island-world':'healing'}})).code,429)
 assert.equal((await own('unlock',{account:'kyungmin'})).code,200);await enter('healing','kyungmin')
 // The log: filters, paging, and every change named.
 const kinds=(await read('log',{})).map(e=>e.kind);for(const kind of ['edit','undo','reset','kick','unlock','enter','denied'])assert.ok(kinds.includes(kind),kind)
 const faults=await read('log',{kinds:['error']});assert.ok(faults.length>=59&&faults.every(e=>e.kind==='error'&&!/비밀|hello/.test(e.detail)))
 const only=await read('log',{account:'jinju',world:'healing'});assert.ok(only.length&&only.every(e=>e.account==='jinju'))
 const page=await read('log',{}),older=await read('log',{before:page.at(-1).id});assert.equal(page.length,100);assert.ok(older.length&&older[0].id<page.at(-1).id)
 assert.equal((await own('log',{kinds:['x']})).code,400)
}
