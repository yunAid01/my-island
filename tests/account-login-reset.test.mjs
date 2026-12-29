import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const dir=new URL('../tools/pilots/account-admission/',import.meta.url)
const sql=async file=>(await readFile(new URL(file,dir),'utf8')).replaceAll('\r\n','\n')
const source=await sql('postgres/auth-rate.sql')
const body=source.split('$$')[1]
const original='delete from island_account_draft.login_buckets;'
const reset="delete from island_account_draft.login_buckets where kind in ('account','client');"
const digest=value=>createHash('sha256').update(value).digest('hex')

test('expired login window resets only the two constrained kinds with an explicit DELETE predicate',()=>{
 assert.ok(source.includes("kind text not null check(kind in ('account','client'))"))
 assert.deepEqual(body.match(/delete\s+from\s+[^;]+;/gi),[reset])
 assert.ok(body.indexOf(reset)>body.indexOf('if g.until_at<=t then'))
 assert.ok(body.indexOf(reset)<body.indexOf('update island_account_draft.login_gate'))
})

test('stage repair pins the original body and the exact one-statement change, with rollback by default',async()=>{
 const patch=await sql('stage/login-bucket-reset.sql')
 const baseline=body.replace(reset,original)
 assert.equal(digest(baseline),'b163de336753bff2bf70fc1cbbdf0dfdc085f36c75edb56684b84672c55cb8d4')
 for(const text of [original,reset,digest(baseline),digest(body)])assert.ok(patch.includes(text))
 assert.match(patch,/ROLLBACK;\s*$/)
 assert.doesNotMatch(patch,/\b(?:drop|grant|revoke|alter|truncate)\s+(?:function|role|table|database|system|execute|all)\b|\bcommit\s*;/i)
})
