import test from 'node:test'
import assert from 'node:assert/strict'
import {projectFiles,nameViolation,selectFiles,inspectFile,generatedFiles} from '../tools/repo-map.mjs'
test('source folder and file names follow lower-case kebab-case',()=>{
 assert.deepEqual(projectFiles().filter(nameViolation),[])
 for(const path of ['src/Render/Bad.ts','tools/bad_name.mjs','tests/bad file.test.mjs'])assert.equal(nameViolation(path),true)
 for(const path of ['src/world/fish-guide.ts','src/world/quest-save.d.ts','tests/fish-guide.test.mjs','tools/atelier/park-props.py'])assert.equal(nameViolation(path),false)
})
test('domain map resolves real rule, render, API and test paths and skips generated content',()=>{
 const paths=selectFiles('카드')
 for(const p of ['src/world/online-cards.ts','src/render/online-card-room.ts','api/cards.js','tests/online-cards.test.mjs'])assert.ok(paths.includes(p),p)
 assert.equal(inspectFile('server/online-cards-runtime.js').generated,true)
 assert.ok(generatedFiles().has('src/render/atelier-data.ts'))
 assert.ok(inspectFile('src/world/online-cards.ts').exports.includes('cardRequest'))
 assert.throws(()=>inspectFile('private/game.txt'))
})
