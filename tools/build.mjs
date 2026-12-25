// Run the project checks on the preview builder while the Actions runner is unavailable.
// Pass only the toolchain path, not any preview credentials, to the test processes.
if(process.env.VERCEL_ENV==='preview'){
 const {execFileSync}=await import('node:child_process')
 const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true'}
 for(const suite of ['lint','typecheck','test','test:render']){
  execFileSync('npm',['run',suite],{stdio:'inherit',env})
 }
}
import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {bundleSizes,enforceBundleBudget} from './bundle-budget.mjs'
import {verifyPublicAdmission} from './public-admission.mjs'
// Verify both slots through the deployed server path without seeding or logging a save.
if(process.env.VERCEL_ENV==='production'){
 if(!process.env.ISLAND_SAVE_KEY)throw Error('Production profile storage needs its dedicated key.')
 const {default:profile}=await import('../api/profile.js')
 const {default:garden}=await import('../api/garden.js')
 const {issueProfile}=await import('../server/profile-token.js')
 for(const role of ['0','1']){
  const res={setHeader(){},status(n){this.code=n;return this},end(){}}
  await profile({method:'POST',headers:{authorization:'Bearer '+issueProfile(role),'content-type':'application/json'},body:{op:'load'}},res)
  if(res.code!==200)throw Error('Cannot read island profile. Check the server configuration before publishing.')
  await garden({method:'POST',headers:{authorization:'Bearer '+issueProfile(role),'content-type':'application/json'},body:{op:'read'}},res)
  if(res.code!==200)throw Error('Cannot read island garden. Check the server configuration before publishing.')
 }
 console.log('Profile storage verified for both characters (read only).')
}
await build({entryPoints:['src/main.ts'],bundle:true,format:'esm',minify:true,charset:'utf8',outfile:'private/game.txt'})
const privateBundle=await readFile('private/game.txt')
enforceBundleBudget(bundleSizes(privateBundle))
await mkdir('dist',{recursive:true})
// The admission screen must work before a private bundle has been issued.
let page=await readFile('web/index.html','utf8')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css']){
 const art=await readFile('web/'+file,'utf8')
 page=page.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
await writeFile('dist/index.html',page)
await verifyPublicAdmission('dist',privateBundle)
