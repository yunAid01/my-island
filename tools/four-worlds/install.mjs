// Writes the one SQL file to run and the private sign-in list to hand out.
// Both stay in .local-only: the list holds real passwords, the SQL their hashes.
import {randomBytes,randomInt,scryptSync} from 'node:crypto'
import {existsSync} from 'node:fs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {fourWorlds,memberNames} from '../../src/world/accounts/four-worlds.js'
// No look-alikes (0/o, 1/l/i), easy to type on a phone: 20 letters, about 98 bits.
const letters='abcdefghjkmnpqrstuvwxyz23456789'
export const newPassword=()=>Array.from({length:4},()=>Array.from({length:5},()=>letters[randomInt(letters.length)]).join('')).join('-')
export function installSql(schema,people){
 const rows=people.map(({account,password})=>{
  const salt=randomBytes(16)
  return ` ('${account}','${account}','${salt.toString('hex')}','${scryptSync(password,salt,64,{N:16384,r:8,p:1,maxmem:33554432}).toString('hex')}')`
 })
 const seats=Object.entries(fourWorlds).flatMap(([world,{members}])=>members.map((account,seat)=>` ('${world}',${seat},'${account}')`))
 return 'begin;\n'+schema.trim()+'\n\ninsert into island_four.accounts(account,login,salt,hash) values\n'+rows.join(',\n')+
  ';\ninsert into island_four.members(world,seat,account) values\n'+seats.join(',\n')+
  ";\nnotify pgrst,'reload schema';\ncommit;\n\n-- 정상이면 결과가 9, 15 로 나온다.\nselect (select count(*) from island_four.accounts) as accounts,(select count(*) from island_four.members) as seats;\n"
}
export const readSchema=async()=>(await readFile(new URL('./schema.sql',import.meta.url),'utf8')).replace(/\r\n/g,'\n')
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const dir='.local-only/release',list=dir+'/로그인-목록.txt',sql=dir+'/꾸익섬-4월드.sql'
 // Never replace passwords that may already be installed or handed out.
 if(existsSync(list)||existsSync(sql))throw Error('Already prepared in '+dir)
 const people=Object.keys(memberNames).map(account=>({account,password:newPassword()}))
 const worlds=account=>Object.values(fourWorlds).filter(w=>w.members.includes(account)).map(w=>w.label).join(', ')
 await mkdir(dir,{recursive:true})
 await writeFile(sql,installSql(await readSchema(),people))
 await writeFile(list,'꾸익섬 개인 로그인 (각자에게 자기 것만 전달하세요)\n\n'+people.map(p=>`${memberNames[p.account]}\n  아이디: ${p.account}\n  암호: ${p.password}\n  월드: ${worlds(p.account)}\n`).join('\n'))
 console.log('Prepared '+sql+' and the sign-in list. Neither is committed.')
}
