// Node operator process only. No server, port, arbitrary endpoint, SQL runner,
// secret arguments, persistent secrets store or public route.
import {existsSync} from 'node:fs'
import {lstat,mkdir,readFile,realpath,writeFile} from 'node:fs/promises'
import {basename,dirname,isAbsolute,join,resolve} from 'node:path'
import {guard,observation,project,requireOffline,validateSet} from './policy.mjs'

async function directory(path,prepare){
 guard(isAbsolute(path)&&!/^[/\\]{2}/.test(path)&&resolve(path)===path)
 const parent=await realpath(dirname(path))
 guard(join(parent,basename(path))===path)
 for(let p=parent;;p=dirname(p)){
  guard(!existsSync(join(p,'.git'))&&!/(^|[/\\])(?:OneDrive|Dropbox|Google Drive)(?:$|[/\\ -])/i.test(p))
  if(p===dirname(p))break
 }
 if(prepare)await mkdir(path,{mode:0o700})
 const d=await lstat(path)
 guard(d.isDirectory()&&!d.isSymbolicLink()&&(process.platform==='win32'||!(d.mode&0o077)))
 return {
  unused:()=>!existsSync(join(path,'started.json'))&&!existsSync(join(path,'result.json')),
  write:(file,text)=>writeFile(join(path,file),text,{flag:'wx',mode:0o600}),
  async read(file){
   const name=join(path,file),s=await lstat(name)
   guard(s.isFile()&&!s.isSymbolicLink()&&s.nlink===1&&s.size<=16384&&(process.platform==='win32'||!(s.mode&0o077)))
   return JSON.parse(await readFile(name,'utf8'))
  }
 }
}
async function prepare(dir){
 const {estateFixture}=await import('../account-admission/stage/estates/prepare.mjs')
 const {fullPlan}=await import('../account-handoff/closed-plan.mjs')
 const {windowFiles}=await import('./window.mjs')
 const {history}=await import('./history.mjs')
 const set=estateFixture()
 for(const [name,text] of Object.entries({...fullPlan,...set.files,...windowFiles(set),...history})){
  guard(/ROLLBACK;\s*$/.test(text)&&!/^\s*COMMIT;/im.test(text))
  await dir.write(name+'.sql',text)
 }
 await dir.write('usage.json',JSON.stringify({project,privateOnly:false,isolated:false,free:false,hobby:false,
  observed:null,reset:null,remaining:null,forecast:null,delayed:null},null,2))
 await dir.write('manifest.json',JSON.stringify(set.manifest))
 console.log('OFFLINE_PREPARED')
}
async function run(dir,checkOnly){
 guard(dir.unused())
 const usage=await dir.read('usage.json'),manifest=await dir.read('manifest.json')
 validateSet(manifest);observation(usage)
 if(checkOnly){console.log('LOCAL_READY');return}
 const {credentials}=await import('./credentials.mjs')
 const {trial}=await import('./trial.mjs')
 const access=credentials(process.env)
 const abort=new AbortController()
 for(const event of ['SIGINT','SIGTERM'])process.on(event,()=>abort.abort())
 await dir.write('started.json',JSON.stringify({started:Date.now(),usage}))
 const result=await trial({manifest,usage,credentials:access,abort})
 console.log(JSON.stringify(result))
 const ended=Date.now()
 await dir.write('result.json',JSON.stringify({ended,recheckAt:ended+3600000,...result}))
 if(!result.ok)process.exitCode=1
}
try{
 requireOffline(process.env)
 const [mode,target,path]=process.argv.slice(2)
 guard(process.argv.length===5&&['prepare','check-ready','run-once'].includes(mode)&&target===project)
 const dir=await directory(path,mode==='prepare')
 if(mode==='prepare')await prepare(dir)
 else await run(dir,mode==='check-ready')
}catch{
 console.error('STOP_OPERATOR_CHECK_IF_STARTED_VERIFY_CLOSURE')
 process.exitCode=1
}
