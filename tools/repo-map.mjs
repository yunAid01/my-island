import {readFileSync,readdirSync,statSync,existsSync,mkdirSync,mkdtempSync} from 'node:fs'
import {resolve,relative,dirname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import ts from 'typescript'
export const root=fileURLToPath(new URL('../',import.meta.url))
export const layers={ 'src/app':'application orchestration', 'src/world':'pure game rules and save contracts', 'src/render':'visuals, UI, runtime adapters',api:'HTTP handlers',server:'storage, authentication and server-only contracts',tools:'local QA, build and asset creation',tests:'automated verification'}
const domains={
 maps:['지도','isle-map','atlas','map-marker','map-chart'],
 app:['앱','src/app/','src/main.ts'],
 fishing:['낚시','fish','bait','angling','aquarium','waters','cast','mileage'],
 farming:['농사','farm','field','crop','orchard','meadow','workbench','workshop','settlement','forage','harvest'],
 residents:['주민','resident','neighbor','botta','dialogue','greet','social','friend'],
 story:['스토리','quest','tale','chronicle','lantern','attendance','calendar','daily','milestone'],
 park:['꾸버랜드','park-','theme-park','ride','coaster','fair-','garden-roof','bumper'],
 cards:['카드','card','gostop','hwatu','joker','gem-board','fair-'],
 travel:['섬','island','voyage','journey','atlas','harbor','station','city-','terrain','portal','monster'],
 interior:['집','furniture','room-','house','cottage','appliance','wardrobe','retreat','kitchen'],
 saves:['저장','profile','save','storage','village-rows','garden-sync','guest-ticket','post','pair','server-runtime'],
 graphics:['그래픽','render/','atelier/','studio.py','mesh','vfx','daylight','quality','scenery','material','texture','glb','palette'],
 operations:['운영','api/','server/','build','verify','architecture','repo-map','production','bundle-budget','admission','deployed-api','src/main.ts','web/index.html'],
}
const entries={'src/main.ts':'application entry and integration','web/index.html':'DOM shell and shared CSS'}
const sourceExt=/\.(?:ts|js|mjs|cjs|py)$/
export function projectFiles(base=root){
 const files=[]
 function walk(path){
  for(const e of readdirSync(path,{withFileTypes:true})){
   if(e.name.startsWith('.')||e.name==='node_modules'||e.name==='__pycache__')continue
   const name=resolve(path,e.name)
   if(e.isDirectory())walk(name)
   else if(e.isFile()&&sourceExt.test(e.name))files.push(relative(base,name).split(sep).join('/'))
  }
 }
 for(const directory of Object.keys(layers))if(existsSync(resolve(base,directory)))walk(resolve(base,directory))
 return [...new Set([...files,...Object.keys(entries).filter(path=>existsSync(resolve(base,path)))])].sort()
}
export function generatedFiles(base=root){return new Set(readFileSync(resolve(base,'.rgignore'),'utf8').split(/\r?\n/).filter(x=>x.startsWith('/')).map(x=>x.slice(1)).concat('server/online-cards-runtime.js'))}
export function roleOf(path){return entries[path]??Object.entries(layers).find(([p])=>path.startsWith(p+'/'))?.[1]??'unknown'}
export function nameViolation(path){
 if(path==='web/index.html')return false
 const parts=path.split('/'),file=parts.pop()??''
 return !parts.every(x=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x))||!/^([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.(?:test|spec|d))?\.(?:ts|js|mjs|cjs|py)$/.test(file)
}
export function selectFiles(term,files=projectFiles()){
 const q=term.toLowerCase(),d=Object.keys(domains).find(key=>key===q||domains[key][0]===q),patterns=d?domains[d].slice(1):[q]
 return files.filter(path=>patterns.some(word=>path.toLowerCase().includes(word)))
}
export function inspectFile(path,base=root){
 if(!projectFiles(base).includes(path))throw Error('Use an exact indexed source file path')
 const file=resolve(base,path),bytes=statSync(file).size
 if(generatedFiles(base).has(path))return {path,role:'generated payload; inspect its source generator and consumers instead',bytes,generated:true}
 const text=readFileSync(file,'utf8'),lines=text.split(/\r?\n/).length
 if(path.endsWith('.html'))return {path,role:roleOf(path),bytes,lines}
 if(path.endsWith('.py'))return {path,role:roleOf(path),bytes,lines,functions:[...text.matchAll(/^def ([a-zA-Z0-9_]+)/gm)].map(x=>x[1])}
 const source=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),exports=[]
 for(const s of source.statements){
  if(ts.isExportDeclaration(s)&&s.moduleSpecifier){
   if(s.exportClause&&ts.isNamedExports(s.exportClause))for(const item of s.exportClause.elements)exports.push(item.name.text)
   else if(s.exportClause&&ts.isNamespaceExport(s.exportClause))exports.push(s.exportClause.name.text)
   else exports.push('* from '+s.moduleSpecifier.text)
   continue
  }
  if(!s.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))continue
  if(s.name)exports.push(s.name.getText(source))
  if(ts.isVariableStatement(s))for(const v of s.declarationList.declarations)exports.push(v.name.getText(source))
  if(s.modifiers?.some(m=>m.kind===ts.SyntaxKind.DefaultKeyword))exports.push('default')
 }
 const facade=source.statements.length>0&&source.statements.every(s=>ts.isExportDeclaration(s)&&!!s.moduleSpecifier)
 return {path,role:roleOf(path),bytes,lines,exports,facade,imports:ts.preProcessFile(text,true,true).importedFiles.map(x=>x.fileName)}
}
/** Show the implementation once; keep aliases when their target is not in this search. */
export function canonicalPaths(matches,base=root){
 const set=new Set(matches),generated=generatedFiles(base)
 return matches.filter(path=>{
  const file=resolve(base,path)
  if(generated.has(path)||!/\.(ts|js|mjs)$/.test(path)||statSync(file).size>4096)return true
  const source=ts.createSourceFile(path,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true)
  if(!source.statements.length||!source.statements.every(s=>ts.isExportDeclaration(s)&&s.moduleSpecifier&&ts.isStringLiteral(s.moduleSpecifier)))return true
  return !source.statements.every(s=>s.moduleSpecifier.text.startsWith('.')&&set.has(relative(base,resolve(dirname(file),s.moduleSpecifier.text)).split(sep).join('/')))
 })
}
export function folderTree(files=projectFiles()){
 const counts=new Map()
 for(const file of files){
  const parts=file.split('/');parts.pop()
  for(let depth=1;depth<=parts.length;depth++){
   const directory=parts.slice(0,depth).join('/')
   counts.set(directory,(counts.get(directory)??0)+1)
  }
 }
 return [...counts.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([path,count])=>({path,count}))
}
function main(){
 const [term,option]=process.argv.slice(2),files=projectFiles(),generated=generatedFiles()
 if(term==='--tree'){
  for(const {path,count} of folderTree(files))console.log('  '.repeat(path.split('/').length-1)+path.split('/').at(-1)+'/ ('+count+')')
  return
 }
 if(!term||term==='--summary'){
  for(const [p,role] of Object.entries(layers))console.log(`${p}: ${files.filter(f=>f.startsWith(p+'/')).length} source files — ${role}`)
  for(const [p,role] of Object.entries(entries))console.log(p+': '+role)
  console.log('Domains: '+Object.keys(domains).join(', '));console.log('Use: node tools/repo-map.mjs <domain|keyword> [--check|--all-paths]; --tree; or --file <exact path>')
  const sizes=files.filter(x=>!generated.has(x)).map(path=>({path,bytes:statSync(resolve(root,path)).size})).sort((a,b)=>b.bytes-a.bytes).slice(0,8)
  console.log('Largest non-generated files (bytes):',sizes.map(x=>`${x.path} ${x.bytes}`).join('; '));return
 }
 if(term==='--file'){console.log(JSON.stringify(inspectFile(option),null,2));return}
 const matches=selectFiles(term,files)
 if(!matches.length)throw Error('No matching files: '+term)
 const tests=matches.filter(p=>p.startsWith('tests/')&&p.endsWith('.test.mjs'))
 if(option==='--check'){
  if(!tests.length)throw Error('No matching focused tests; inspect the domain map first')
  console.log(`Focused only: ${tests.length} files; full release verify still required.`)
  const local=resolve(root,'.local-only');mkdirSync(local,{recursive:true});const logs=mkdtempSync(resolve(local,'domain-check-'))
  console.log('Full log: '+resolve(logs,'spec.log'))
  const r=spawnSync(process.execPath,['--experimental-strip-types','--test','--test-reporter=./tools/ai-test-reporter.mjs','--test-reporter=spec','--test-reporter-destination=stdout','--test-reporter-destination='+resolve(logs,'spec.log'),...tests],{cwd:root,stdio:'inherit'});process.exitCode=r.status??1;return
 }
 const canonical=option==='--all-paths'?matches:canonicalPaths(matches)
 if(canonical.length!==matches.length)console.log('Compatibility aliases hidden: '+(matches.length-canonical.length)+' (use --all-paths to include)')
 for(const p of Object.keys(layers)){
  const group=canonical.filter(f=>f.startsWith(p+'/'))
  if(group.length)console.log(`\n${p} (${group.length}):\n`+group.map(f=>'  '+f+(generated.has(f)?' [generated; do not open by default]':'')).join('\n'))
 }
 for(const [p,role] of Object.entries(entries))if(matches.includes(p))console.log(p+' — '+role)
 if(tests.length)console.log(`\nFocused test command: node tools/repo-map.mjs ${term} --check (not release verification)`)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main()
