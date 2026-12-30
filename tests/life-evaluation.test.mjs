import test from 'node:test'
import assert from 'node:assert/strict'
import {islandEvaluation,homeEvaluation} from '../src/world/quests/life-evaluation.ts'
import {settlement} from '../src/world/land/settlement.ts'
import {roomDefaults,roomTheme} from '../src/world/homes/room-decor.ts'
import {starterYard} from '../src/world/homes/yard.ts'

test('island evaluation starts at one welcoming star and only saved activity earns criteria',()=>{
 const home=settlement(null)
 const base=islandEvaluation(home,starterYard(),{})
 assert.equal(base.stars,1)
 home.decor=[['bench'],['bloom'],['light']]
 assert.equal(islandEvaluation(home,starterYard(),{}).stars,1)
 home.decor=[['bench',1,1,0],['bench',2,1,0],['bench',3,1,0]]
 assert.equal(islandEvaluation(home,starterYard(),{}).criteria[0].met,false,'duplicate kinds alone do not satisfy variety')
 home.decor=[['bench',1,1,0],['bloom',2,1,0],['light',3,1,0]]
 home.harvested=4
 home.badges=['lava','ice']
 const journal={'a':{count:0,total:1,best:10,donated:true}}
 home.insects={counts:[0,0,0,0,0,0],total:[1,0,0,0,0,0],ready:[0,0,0,0,0,0],donated:[0]}
 const before=JSON.stringify({home,journal})
 assert.equal(islandEvaluation(home,starterYard(),journal).stars,5)
 assert.equal(JSON.stringify({home,journal}),before)
})
test('home evaluation is about saved personal touches, not money, inventory or a required matching color',()=>{
 const base=roomDefaults(0),fresh=homeEvaluation(base,base,[])
 assert.equal(fresh.grade,'새싹방')
 assert.equal(fresh.criteria.every(c=>!c.met),true)
 const theme=roomTheme(base,1)
 const placed=[{index:0,x:0,z:0,turn:0},{index:2,x:2,z:0,turn:0},{index:1,x:4,z:0,turn:0}]
 const furnished=homeEvaluation({...theme,bedside:2,cabinet:3},base,placed)
 assert.equal(furnished.grade,'정성방')
 assert.ok(furnished.criteria.every(c=>c.met))
 assert.equal(homeEvaluation({...theme,bedside:2,cabinet:3},base,[placed[0],placed[0],placed[0]]).criteria[2].met,false)
})
