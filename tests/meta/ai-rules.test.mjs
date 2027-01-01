import {browserParts,testShards} from '../../tools/check-parts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'

const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8').replace(/\r\n/g,'\n')

test('one deployment status line in AGENTS.md is the only place that says whether shipping is allowed',()=>{
 const lines=read('AGENTS.md').split('\n').filter(line=>line.startsWith('**배포 상태:'))
 assert.equal(lines.length,1)
 assert.match(lines[0],/^\*\*배포 상태: (보류|허용)\*\* \(\d{4}-\d{2}-\d{2}\)$/)
 for(const file of ['CLAUDE.md','GEMINI.md','README.md','docs/architecture-map.md'])
  assert.doesNotMatch(read(file),/배포 상태: ?(보류|허용)/,file+' must link to AGENTS.md instead of repeating the value')
})

test('every AI entry file imports the shared rules and adds none of its own',()=>{
 assert.match(read('CLAUDE.md'),/^@AGENTS\.md\n/)
 assert.equal(read('CLAUDE.md'),read('GEMINI.md'))
 // Other tools look for these names; a second rule book would drift from AGENTS.md.
 for(const file of ['.cursorrules','.cursor/rules','.github/copilot-instructions.md','.windsurfrules'])
  assert.equal(existsSync(new URL('../../'+file,import.meta.url)),false,file)
})

test('local, AI, preview and CI gates run the same checks',()=>{
 const scripts=JSON.parse(read('package.json')).scripts
 const ci=read('.github/workflows/island.yml'),ai=read('tools/verify-ai.mjs'),preview=read('tools/build.mjs')
 for(const name of ['lint','typecheck','test','test:render','build']){
  const command=name==='test'?'npm test':'npm run '+name
  assert.ok(scripts.verify.split(' && ').includes(command),'verify: '+name)
  if(!name.startsWith('test'))assert.ok(ci.split('\n').some(line=>line.trim()==='- run: '+command),'CI: '+name)
  const step={test:'world','test:render':'render'}[name]??name
  assert.ok(ai.includes(`['${step}',`),'verify:ai: '+name)
  if(name!=='build')assert.match(preview,new RegExp(`VERCEL_FULL_TEST==='1'\\?\\[[^\\]]*'${name}'`),'full preview: '+name)
 }
 // CI runs the two test suites in shards that together hold every file once.
 const matrix=key=>[...ci.match(new RegExp(' '+key+': \\[(.*)\\]'))[1].matchAll(/'([^']+)'/g)].map(m=>m[1])
 assert.deepEqual(matrix('suite').flatMap(suite=>matrix('shard').map(shard=>[suite,shard])),testShards)
 assert.ok(ci.includes('- run: node tools/test-plan.mjs ${{ matrix.suite }} --shard ${{ matrix.shard }}'))
 // CI holds the whole suite; an ordinary preview still repeats the guarding checks.
 assert.ok(preview.includes("]:['verify:fast']"))
 assert.equal(scripts['verify:fast'],'node tools/verify-core.mjs')
})

test('CI runs every browser part and verify fails unless all of them passed',()=>{
 const ci=read('.github/workflows/island.yml').replaceAll('\r\n','\n'),check=read('tools/check.mjs')
 const job=name=>ci.split(/\n(?= {2}[\w-]+:\n)/).find(part=>part.startsWith('  '+name+':\n'))
 const parts=[...job('browser').match(/part: \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1])
 assert.deepEqual(parts,browserParts)
 for(const part of ['shows','together','together-trip'])assert.ok(check.includes(`'${part}'`),part)
 for(const size of [1280,390])for(const kind of ['','-work','-trip','-village','-outings','-shop'])assert.ok(browserParts.includes(size+kind))
 for(const kind of ['work','trip','village','outings','shop'])assert.ok(check.includes(`[w+'-${kind}',${kind}]`),kind)
 assert.ok(check.includes('[String(w),alone]')&&check.includes('part===name'))
 assert.ok(job('browser').includes('node tools/check.mjs ${{ matrix.part }}'))
 // A skipped or cancelled part must turn verify red, so it always runs and looks.
 assert.match(job('verify'),/if: always\(\)\n\s+needs: \[review-plan, rules, tests, browser, tea-studio, preview, production\]/)
 assert.match(job('verify'),/test "\$RULES" = success && test "\$TESTS" = success && test "\$BROWSER" = success && test "\$TEA" = success/)
 assert.match(job('verify'),/test "\$PRODUCTION" = success \|\| exit 1/)
 assert.match(job('verify'),/test "\$RULES" = skipped && test "\$TESTS" = skipped && test "\$BROWSER" = skipped && test "\$TEA" = skipped/)
 assert.match(job('verify'),/test "\$PREVIEW" = success \|\| test "\$PREVIEW" = skipped \|\| exit 1/)
 assert.match(job('receipt'),/needs: \[verify, tea-studio\]/)
 assert.match(job('review-plan'),/uses: actions\/download-artifact@[0-9a-f]{40} # v4/)
})

test('AGENTS.md defines exactly the five shared remote branch roles',()=>{
 const table=read('AGENTS.md').split('\n').filter(line=>/^\| (art\/|work\/|main |backup\/)/.test(line))
 const names=table.map(line=>line.split('|')[1].trim())
 assert.deepEqual(names,['art/blender-detail','work/gpt','work/motion-studio','main','backup/archive'])
 assert.equal(read('CLAUDE.md').trim(),'@AGENTS.md')
 assert.equal(read('GEMINI.md').trim(),'@AGENTS.md')
})

test('a passing PR can issue its receipt even though main-only ancestors were skipped',()=>{
 const receipt=read('.github/workflows/island.yml').split('\n  receipt:\n')[1]
 const condition=receipt.match(/^    if: (.+)$/m)[1]
 assert.deepEqual(condition.split(' && '),[
  "github.event_name == 'pull_request'",
  "!cancelled()",
  "github.event.pull_request.head.repo.full_name == github.repository",
  "needs.verify.result == 'success'",
  "needs.tea-studio.result == 'success'"
 ])
 assert.match(receipt,/node tools\/ci-review-command.mjs receipt/)
 assert.match(receipt,/if-no-files-found: error/)
})

test('only integration and production branches opt in to automatic Git deployment',()=>{
 const {git:{deploymentEnabled}}=JSON.parse(read('vercel.json'))
 assert.deepEqual(deploymentEnabled,{'art/blender-detail':false,'work/gpt':false,'work/motion-studio':true,main:true,'backup/archive':false})
})
