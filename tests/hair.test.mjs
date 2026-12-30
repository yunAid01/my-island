import test from 'node:test'
import assert from 'node:assert/strict'
import {hairColors,hairStyles,lookOf,readLook,validHair} from '../src/world/wardrobe/hair.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const base={role:2,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0}
test('a cut is one known style and one known dye; the drawn hair is not a cut',()=>{
 for(const style of Object.keys(hairStyles))for(const color of Object.keys(hairColors))assert.equal(validHair(style+'-'+color),style+color!=='ownown')
 for(const bad of ['','bob','bob-','bob-ink-x','toString-ink','bob-constructor','<b>-ink',3,null,undefined,[],{}])assert.equal(validHair(bad),false,String(bad))
})
test('one word carries character and cut, and older words still read',()=>{
 assert.equal(lookOf({}),undefined);assert.equal(lookOf(undefined),undefined)
 assert.equal(lookOf({avatar:'hyerin'}),'hyerin')
 assert.deepEqual(readLook('hyerin'),{avatar:'hyerin',hair:undefined})
 assert.deepEqual(readLook(lookOf({avatar:'hyerin',hair:'bob-mint'})),{avatar:'hyerin',hair:{style:'bob',color:'mint'}})
 assert.deepEqual(readLook(lookOf({hair:'own-honey'})),{avatar:'',hair:{style:'own',color:'honey'}})
 assert.equal(readLook('hyerin/<script>').hair,undefined)
})
test('friends see the cut; a pose without one, or with an unknown one, is still accepted',()=>{
 assert.equal(readPose(publicPose({...base,hair:'bob-mint'}),0).hair,'bob-mint')
 assert.ok(!('hair' in publicPose(base)));assert.ok(readPose(publicPose(base),0))
 assert.ok(!('hair' in publicPose({...base,hair:'mohawk-neon'})))
 const later=readPose({...base,avatar:'hyerin',hair:'mohawk-neon'},0)
 assert.equal(later.hair,undefined);assert.equal(later.avatar,'hyerin')
})
