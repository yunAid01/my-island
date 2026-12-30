import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {inflateSync} from 'node:zlib'
import {dirname} from 'node:path'
import {build} from 'esbuild'
import {bundleSizes,bundleStatus} from './bundle-budget.mjs'

// This is an offline A/B for compression-only changes on the current source tree.
// No bundle is written or printed; use the exact pre-compression commit as input.
const revision=process.argv[2]
assert.match(revision??'',/^[0-9a-f]{7,40}$/i,'Supply a local Git commit SHA')
const asset='src/render/plaza/teatime-data.ts'
const old=execFileSync('git',['show',revision+':'+asset],{encoding:'utf8'})
const current=await readFile(asset,'utf8')
const unpack=source=>new Map([...source.matchAll(/\b(\w+):'([^']+)'/g)].map(([,name,encoded])=>[name,inflateSync(Buffer.from(encoded,'base64'))]))
const a=unpack(old),b=unpack(current)
assert.deepEqual([...a.keys()],[...b.keys()])
assert.equal(a.size,4)
const hash=buffer=>createHash('sha256').update(buffer).digest('hex')
for(const [name,raw] of a){
 assert.ok(raw.equals(b.get(name)),name+' decoded bytes differ')
 console.log(JSON.stringify({asset:name,decodedBytes:raw.length,sha256:hash(raw),unchanged:true}))
}
const notices=source=>[...source.matchAll(/\/\*![\s\S]*?\*\/|\/\*[^*]*(?:\*(?!\/)[\s\S]*?)?\*\//g)]
 .map(m=>m[0]).filter(s=>s.startsWith('/*!')||/@license|@preserve|Bundled license information:/i.test(s))
 .map(hash)
// The default legal-comment handling stays enabled. Compare bundles from the
// same source with only charset/asset changes; parsed UTF-8 is checked strictly.
let baselineNotices
for(const [label,charset,assetText] of [
 ['baseline','ascii',old],['utf8-only','utf8',old],
 ['compression-only','ascii',current],['combined','utf8',current]
]){
 const {outputFiles}=await build({
  entryPoints:['src/main.ts'],bundle:true,format:'esm',minify:true,charset,
  write:false,plugins:[{name:'local-lossless-audit',setup(builder){
   builder.onLoad({filter:/[\\/]teatime-data\.ts$/},args=>({contents:assetText,loader:'ts',resolveDir:dirname(args.path)}))
  }}]
 })
 const data=outputFiles[0].contents,source=new TextDecoder('utf-8',{fatal:true}).decode(data)
 const legal=notices(source)
 if(!baselineNotices){baselineNotices=legal;assert.ok(legal.length,'Expected bundled license notices')}
 else assert.deepEqual(legal,baselineNotices,'Bundled license notices changed')
 const sizes=bundleSizes(data)
 console.log(JSON.stringify({variant:label,...sizes,status:bundleStatus(sizes),licenseNotices:legal.length}))
}
