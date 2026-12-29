// Real SQL, real handlers, no network: PGLITE=<path to pglite/dist/index.js> node tools/four-worlds/check.mjs
import {localDatabase,pretendGame} from './local-db.mjs'
import {run} from './scenario.mjs'
const {db,installed}=await localDatabase(),saves=async()=>JSON.stringify((await db.query('select * from island_private.profiles order by role_id')).rows)
console.log('Installed:',installed)
await db.exec('reset role');const old=await saves();await db.exec('set role anon')
await pretendGame('game')
await run('game')
for(const q of ['select * from island_four.accounts','select * from island_four.docs','select island_four.scope_of($$x$$)']){
 let open=true;try{await db.query(q)}catch{open=false}
 if(open)throw Error('Public access: '+q)
}
await db.exec('reset role')
if(await saves()!==old)throw Error('Old saves changed')
console.log('PASS: real SQL and handlers, 5/4/4/2 seats, old saves untouched',(await db.query('select count(*)::int docs,sum(octet_length(state::text))::int bytes from island_four.docs')).rows[0])
