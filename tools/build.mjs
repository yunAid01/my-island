// GitHub runs every test on this commit. The preview builder repeats the checks that
// guard saves, sign-in and layout; VERCEL_FULL_TEST=1 brings the whole suite back.
// Pass only the toolchain path, not any preview credentials, to the test processes.
if(process.env.VERCEL_ENV==='preview'){
 const {execFileSync}=await import('node:child_process')
 const env={PATH:process.env.PATH,HOME:process.env.HOME,CI:'true'}
 for(const suite of process.env.VERCEL_FULL_TEST==='1'?['lint','typecheck','test','test:render']:['verify:fast']){
  execFileSync('npm',['run',suite],{stdio:'inherit',env})
 }
}
import {build} from 'esbuild'
import {buildIsland,packIsland,compressIsland} from './island-pack.mjs'
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises'
import {bundleSizes,enforceBundleBudget} from './bundle-budget.mjs'
import {writeIslandVisits} from './island-visits.mjs'
import {writeAccountRenderer} from './account-renderer-bundle.mjs'
import {withTabIcon} from './tab-icon.mjs'
import {withPolicy} from './page-policy.mjs'
import {adminPage,notionPage} from './admin/page.mjs'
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
 const {legacyLayoutReady}=await import('../server/legacy-layout.js')
 if(!await legacyLayoutReady())throw Error('Four-player layout conflicts with saved land or storage is unavailable; not publishing.')
 console.log('Four legacy profiles: new hill and station footprints verified (read only).')
}
const files=await buildIsland(),later=files.filter(f=>f.part==='later')
const privateBundle=Buffer.from(packIsland(files))
await mkdir('private',{recursive:true})
await writeFile('private/game.txt',privateBundle)
// The budget guards what a player waits for before the island appears.
enforceBundleBudget(bundleSizes(Buffer.from(packIsland(files.filter(f=>f.part==='core')))))
if(later.length)console.log('Follows after the start: '+later.map(f=>f.name+' '+Buffer.byteLength(f.text)+' B').join(', '))
// The host sends this copy as it is. It is about a seventh smaller than gzip.
if(process.env.VERCEL)await writeFile('private/game.br',compressIsland(privateBundle,process.env.VERCEL_ENV))
await mkdir('dist',{recursive:true})
// The admission screen must work before a private bundle has been issued.
let page=await readFile('web/index.html','utf8')
// Keep the entry page self-contained, including the font's distribution terms.
const face=await readFile('web/Jua-Regular.woff2'),licence=await readFile('web/Jua-OFL.txt','utf8')
const theme=await readFile('web/paper.css','utf8')
page=page.replace('<link rel="stylesheet" href="paper.css">',()=>'<style>'+theme+'</style>')
 .replace('Jua-Regular.woff2',()=> 'data:font/woff2;base64,'+face.toString('base64'))
 .replace('/*Jua-OFL.txt*/',()=> '/*'+licence+'*/')
for(const file of ['winter-bay.svg','sign.svg','arrival-art.svg','arrival.css','campus.css','campus.html']){
 const art=await readFile('web/'+file,'utf8')
 page=page.replace('<!--'+file+'-->',()=>file.endsWith('.css')?'<style>'+art+'</style>':art)
}
const report=(await readFile('web/error-card.js','utf8')+await readFile('web/error-report.js','utf8')).replace('{{build}}',(process.env.VERCEL_GIT_COMMIT_SHA??'').slice(0,7)||'local')
const clock=await build({entryPoints:['src/app/arrival-clock.ts'],write:false,bundle:true,minify:true,format:'iife'})
page=page.replace('/*arrival-clock*/',()=>clock.outputFiles[0].text)
const loader=await readFile('web/island-loader.js','utf8')+await readFile('web/four-worlds-entry.js','utf8')
page=page.replace('/*island-loader.js*/',()=>loader)
page=page.replace('/*error-report.js*/',()=>report)
page=await withTabIcon(page)
// Phones fetch the home screen picture on their own, so it adds nothing to the page.
await copyFile('web/apple-touch-icon.png','dist/apple-touch-icon.png')
await writeFile('private/admin.html',await adminPage())
await writeFile('private/admin-notion.html',await notionPage())
const accountRenderer=await writeAccountRenderer()
const visits=await writeIslandVisits()
await writeFile('dist/index.html',withPolicy(page,{visits:visits.pages}))
console.log('Far islands: '+Object.entries(visits.cargo).map(([id,c])=>id+' '+(c.size/1e6).toFixed(1)+' MB in '+c.parts).join(', '))
await verifyPublicAdmission('dist',privateBundle,[...files.map(f=>f.text),...visits.pages,...(accountRenderer?[accountRenderer]:[])])
