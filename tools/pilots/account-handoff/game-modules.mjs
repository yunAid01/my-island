import {build} from 'esbuild'
import {buildIsland,packIsland} from '../../island-pack.mjs'
import {bundleSizes,enforceBundleBudget} from '../../bundle-budget.mjs'

// Keep the shipping core/room boundary and enforce the same authenticated
// renderer size ceiling separately on both parts. No files written to dist.
export async function gameModules(house=false,voyage=false){
 if(process.env.VERCEL_ENV||process.env.VERCEL||process.env.NODE_ENV==='production')throw Error('Local only')
 const files=await buildIsland()
 const pack=part=>Buffer.from(packIsland(files.filter(f=>f.part===part)))
 const entry=voyage?'tools/pilots/account-handoff/voyage-entry.mjs':'src/app/session/account-main-local.ts'
 const define={LOCAL_VISITS:JSON.stringify(house===true),LOCAL_ROUTES:JSON.stringify(voyage?.routes??null)}
 const {outputFiles}=await build({entryPoints:[entry],define,bundle:true,format:'esm',minify:true,charset:'utf8',write:false})
 const core=pack('core'),rooms=pack('later'),controller=Buffer.from(outputFiles[0].contents)
 for(const code of [core,rooms,controller])enforceBundleBudget(bundleSizes(code))
 return {core,rooms,controller}
}
