import {build} from 'esbuild'
import {mkdir,copyFile} from 'node:fs/promises'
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
await build({entryPoints:['src/main.ts'],bundle:true,format:'esm',minify:true,outfile:'private/game.txt'})
await mkdir('dist',{recursive:true})
await copyFile('web/index.html','dist/index.html')
