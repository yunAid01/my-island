import {build} from 'esbuild'
import {writeFile} from 'node:fs/promises'
import {bundleSizes,enforceBundleBudget} from './bundle-budget.mjs'
import {accountRendererConfig} from '../server/account-renderer-preview.js'

export async function buildAccountRenderer(){
 const {outputFiles}=await build({entryPoints:['src/app/session/account-private-runtime.ts'],bundle:true,format:'esm',minify:true,charset:'utf8',write:false})
 const code=Buffer.from(outputFiles[0].contents)
 enforceBundleBudget(bundleSizes(code))
 return code
}
export async function writeAccountRenderer(env=process.env){
 if(!accountRendererConfig(env))return null
 const code=await buildAccountRenderer()
 await writeFile('private/account-preview.txt',code)
 return code
}
