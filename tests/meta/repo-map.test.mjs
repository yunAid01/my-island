import test from 'node:test'
import assert from 'node:assert/strict'
import {projectFiles,nameViolation,selectFiles,inspectFile,generatedFiles,folderTree,canonicalPaths} from '../../tools/repo-map.mjs'
test('source folder and file names follow lower-case kebab-case',()=>{
 assert.deepEqual(projectFiles().filter(nameViolation),[])
 for(const path of ['src/Render/Bad.ts','tools/bad_name.mjs','tests/bad file.test.mjs'])assert.equal(nameViolation(path),true)
 for(const path of ['src/world/fishing/catalog/fish-guide.ts','src/world/quests/quest-save.d.ts','tests/unit/world/fishing/fish-guide.test.mjs','tools/atelier/park-props.py'])assert.equal(nameViolation(path),false)
})
test('domain map resolves real rule, render, API and test paths and skips generated content',()=>{
 const paths=selectFiles('카드')
 for(const p of ['src/world/cards/rooms/online-cards.ts','src/render/cards/rooms/online-card-room.ts','api/cards.js','tests/online-cards.test.mjs'])assert.ok(paths.includes(p),p)
 assert.equal(inspectFile('server/online-cards-runtime.js').generated,true)
 assert.ok(generatedFiles().has('src/render/atelier/atelier-data.ts'))
 assert.ok(inspectFile('src/world/cards/rooms/online-cards.ts').exports.includes('cardRequest'))
 assert.throws(()=>inspectFile('private/game.txt'))
})

test('domain tree, module discovery and compatibility facades resolve implementation',()=>{
 const tree=folderTree()
 assert.ok(tree.some(folder=>folder.path==='src/world/fishing/gear'&&folder.count>2))
 assert.ok(selectFiles('지도').includes('src/render/isle-map/menu.ts'))
 assert.ok(selectFiles('app').includes('src/app/camera/island-camera.ts'))
 const facade=inspectFile('src/render/isle-map.ts')
 assert.equal(facade.facade,true)
 assert.ok(facade.exports.includes('isleMap'))
 assert.ok(facade.imports.some(path=>path.includes('isle-map/menu')))
})

test('search shows canonical implementations instead of duplicate compatibility aliases',()=>{
 const paths=selectFiles('fishing'),canonical=canonicalPaths(paths)
 assert.ok(canonical.includes('src/world/fishing/catalog/fishing.ts'))
 assert.deepEqual(canonicalPaths(selectFiles('지도')).filter(path=>path==='src/render/isle-map.ts'),[])
 assert.deepEqual(canonicalPaths(['src/world/fishing/catalog/fishing.ts']),['src/world/fishing/catalog/fishing.ts'])
})
