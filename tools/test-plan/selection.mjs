import {spawnSync} from 'node:child_process'
import {discoverTests,slash} from './discovery.mjs'
import {graphFor} from './graph.mjs'
const metaName=/^(?:architecture|ai-.+|bundle-budget|test-plan)\.test\.mjs$/
// Every file lands in exactly one shard, so all shards together are the whole suite.
export const shardFiles=(files,[index,count])=>files.filter((_,i)=>i%count===index-1)
export function classify(entry){
 const name=entry.file.split('/').at(-1)
 if(entry.file.startsWith('tests/meta/')||metaName.test(name)||entry.fs)return 'meta'
 if(entry.file.startsWith('tests/render/')||[...entry.deps].some(p=>p.startsWith('src/render/')))return 'render'
 return 'fast'
}
export function changedPaths(root,base='origin/main'){
 function git(args){
  const r=spawnSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024})
  if(r.status!==0)throw Error(r.error?.message??r.stderr??'git failed')
  return r.stdout.split('\0').filter(Boolean).map(slash)
 }
 try{
  return {paths:[...new Set([...git(['diff','--name-only','--no-renames','-z',base,'--']),...git(['ls-files','--others','--exclude-standard','-z'])])].sort()}
 }catch(e){return {paths:[],error:String(e)}}
}
const generated=/(?:^|\/)(?:blobs|generated)\/|(?:-data|-meshes|-runtime|fish-forms|bag-atlas|patterns)\.[cm]?[jt]s$/
const supported=p=>/^(?:src\/(?:world|render|app)\/|api\/|server\/|tests\/).+\.(?:[cm]?js|tsx?|jsx)$/.test(p)&&!generated.test(p)
export function plan(root,mode,{base='origin/main',paths,error}={}){
 const all=discoverTests(root)
 if(mode==='all')return {files:all,total:all.length,reasons:[]}
 if(mode==='world'||mode==='render')return {files:all.filter(f=>f.startsWith('tests/render/')===(mode==='render')),total:all.length,reasons:[]}
 const analyse=()=>graphFor(root,all).map(e=>({...e,category:classify(e)}))
 if(mode!=='changed')return {files:analyse().filter(e=>e.category===mode).map(e=>e.file),total:all.length,reasons:[]}
 const changed=paths===undefined?changedPaths(root,base):{paths,error}
 const reasons=[]
 if(changed.error)reasons.push('Cannot establish git changes: '+changed.error)
 const keys=new Set(changed.paths.map(slash))
 const docsOnly=keys.size>0&&[...keys].every(p=>p.startsWith('docs/')||['README.md','AGENTS.md','CLAUDE.md','GEMINI.md'].includes(p))
 // Once the selection is necessarily the entire suite, parsing the dependency
 // graph cannot change it. Discovery still includes every nested test.
 if(!docsOnly)for(const p of keys)if(!supported(p))reasons.push('Shared/config/generated/unknown path: '+p)
 if(reasons.length)return {files:all,total:all.length,reasons,changed:changed.paths}
 const entries=analyse()
 if(docsOnly)return {files:entries.filter(e=>e.category==='meta').map(e=>e.file),total:all.length,reasons:[],changed:changed.paths}
 for(const p of keys)if(!entries.some(e=>e.deps.has(p)))reasons.push('No known test dependency: '+p)
 if(keys.size&&entries.some(e=>e.category!=='meta'&&e.unknown))reasons.push('Unresolved or non-literal dependency; use full suite')
 if(reasons.length)return {files:all,total:all.length,reasons,changed:changed.paths}
 return {files:entries.filter(e=>e.category==='meta'||[...keys].some(p=>e.deps.has(p))).map(e=>e.file),total:all.length,reasons,changed:changed.paths}
}
