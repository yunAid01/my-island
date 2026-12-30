import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {settlement} from '../../src/world/land/settlement.ts'
import {homeTrees,treeName,villageCount} from '../../src/world/timber/home-trees.ts'
import {bearsFruit,cutUntil,fellTree,fruitAt,lastFelled,pickTree,standAgain} from '../../src/world/timber/felling.ts'
import {validWoods,woodLimit} from '../../src/world/timber/woods-save.js'
import {readTrees,treeNews} from '../../src/world/timber/mail.ts'
import {shareTrees} from '../../src/render/timber/friends.ts'
import {homeForest} from '../../src/render/timber/home-forest.ts'
import {homeStand} from '../../src/render/timber/stand.ts'
import {farmDuration} from '../../src/world/farming/farm-motion.ts'
import {fruitTrees} from '../../src/world/shops/provisions.ts'
import {span} from '../../src/world/land/scale.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {townBlocked} from '../../src/world/plaza/new-town.ts'
import {validProfile} from '../../server/profile-state.js'

const profile=home=>({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1,yaw:0}})
test('one rule fells every tree of the island and every one stands again after an hour',()=>{
 const home=settlement(null),trees=homeTrees(),t=1_000_000
 assert.ok(trees.length<woodLimit+villageCount)
 assert.ok(trees.every((tree,i)=>tree.id===i&&treeName(tree)))
 assert.equal(new Set(trees.filter(x=>x.fruit>=0).map(x=>x.fruit)).size,fruitTrees.length,'every fruit grows here')
 assert.equal(fellTree(home,trees[40],t),false,'no axe')
 home.axe=true
 const {wood,miles}=home
 for(const tree of trees){assert.ok(fellTree(home,tree,t));assert.equal(fellTree(home,tree,t+standAgain-1),false);assert.equal(cutUntil(home,tree.id),t+standAgain)}
 assert.deepEqual([home.wood-wood,home.miles-miles],[3*trees.length,30*trees.length])
 assert.equal(lastFelled(home),t+standAgain)
 assert.ok(validProfile(profile(home),0))
 assert.deepEqual(settlement(JSON.stringify(home)).woods,home.woods)
 for(const tree of trees)assert.ok(fellTree(home,tree,t+standAgain))
})
test('fruit comes off every fruit tree and leaves it standing',()=>{
 const home=settlement(null),t=1_000_000
 for(const tree of homeTrees()){
  const before=home.fruit?.[tree.fruit]??0,got=pickTree(home,tree,t)
  assert.equal(got>0,bearsFruit(tree));assert.equal(pickTree(home,tree,t+1),0)
  if(tree.fruit>=0)assert.equal(home.fruit[tree.fruit],before+2)
  assert.equal(cutUntil(home,tree.id),0)
  if(got)assert.ok(pickTree(home,tree,fruitAt(home,tree.id)))
 }
 assert.ok(validProfile(profile(home),0))
})
test('old three-fruit saves stay whole and broken records never pass',()=>{
 const home=settlement(null);home.fruit=[1,2,3];home.orchard={seeds:[1,0,2],trees:Array(6).fill(null)}
 assert.ok(validProfile(profile(home),0))
 const back=settlement(JSON.stringify(home));assert.deepEqual([back.fruit,back.orchard.seeds],[[1,2,3],[1,0,2]])
 for(const bad of [null,[],{},{cut:{}},{cut:{},picked:{},x:1},{cut:{256:1},picked:{}},{cut:{'01':1},picked:{}},{cut:{1:-1},picked:{}},{cut:{1:.5},picked:{}}]){
  assert.equal(validWoods(bad),false);assert.equal(validProfile(profile({...home,woods:bad}),0),false)
  assert.equal(settlement(JSON.stringify({...home,woods:bad})).woods,undefined)
 }
})
test('there is room to swing an axe at every tree',()=>{
 const stuck=[]
 for(const t of homeTrees()){
  let room=0
  for(let i=0;i<24;i++){const a=i*Math.PI/12,x=t.x+2.04*Math.sin(a),z=t.z+2.04*Math.cos(a);if(walkingGround('home',0,x,z)!=null&&!townBlocked(x,z))room++}
  if(room<3)stuck.push(treeName(t)+' '+t.id+' '+t.x.toFixed(1)+','+t.z.toFixed(1))
 }
 assert.deepEqual(stuck,[])
})
test('a felled tree tips away from whoever cut it, leaves one stump and comes back',()=>{
 const stand=homeStand(new Scene()),tree=homeTrees()[2],m=new Matrix4(),top=new Vector3()
 const batch=stand.root.getObjectByName('tree-fruit-'+tree.fruit),stumps=stand.root.getObjectByName('woodland-stumps'),all=batch.count
 const cut={cut:id=>id===2?9e9:0,picked:()=>0}
 stand.fell(2,Math.PI/2,10);stand.draw(cut,1000,11.25)
 const slot=[...Array(batch.count).keys()].find(i=>{batch.getMatrixAt(i,m);top.set(0,.6,0).applyMatrix4(m);return Math.hypot(top.x*span-tree.x,top.z*span-tree.z)<1.5})
 batch.getMatrixAt(slot,m);top.set(0,3,0).applyMatrix4(m)
 assert.ok(top.x*span<tree.x-.8,'cut from +x, falls to -x')
 stand.draw(cut,1000,10+farmDuration)
 assert.deepEqual([batch.count,stumps.count,stumps.visible],[all-1,1,true])
 stand.draw(cut,9e9,60);assert.deepEqual([batch.count,stumps.visible],[all,false])
})
test('friends see the same tree come down and a late guest finds the stump',()=>{
 const wires=new Map(),hears=new Map(),wire=me=>({visit:(to,mail)=>{hears.get(to)?.(me,JSON.parse(JSON.stringify(mail)));return true},visits:h=>hears.set(me,h),others:()=>[...wires.keys()].filter(r=>r!==me).map(role=>({role}))})
 const join=role=>{const home=settlement(null),falls=[],stand={fell:(id,yaw)=>falls.push([id,yaw]),draw(){}},forest=homeForest(stand,()=>home,()=>0);wires.set(role,1);const share=shareTrees(wire(role),()=>forest.woods,Date.now);share.tick();return {home,falls,forest,share}}
 const a=join(0),b=join(1),tree=homeTrees()[50];a.home.axe=true
 const cut=a.forest.chop(tree,a.home,{x:tree.x+2,z:tree.z});a.share.felled(50,cut.until,cut.yaw)
 assert.equal(b.falls.length,1);assert.equal(b.falls[0][0],50);assert.ok(Math.abs(b.falls[0][1]-Math.PI/2)<.01)
 assert.notEqual(b.forest.nearest(tree.x,tree.z,1),tree);assert.equal(b.home.woods,undefined,'a friend\'s stump is not saved as mine')
 const c=join(2);assert.equal(c.falls.length,0);assert.notEqual(c.forest.nearest(tree.x,tree.z,1),tree)
})
test('tree mail is bounded and anything odd is ignored',()=>{
 assert.deepEqual(readTrees(treeNews('home',[[3,61_000],[4,10]],1000,1)),{kind:'trees',zone:'home',cuts:[3,60],fell:1})
 assert.equal(treeNews('home',[[3,10]],1000),undefined)
 for(const bad of [null,'x',{kind:'trees',zone:'home',cuts:[]},{kind:'trees',zone:'home',cuts:[1]},{kind:'trees',zone:'home',cuts:[1,3601]},{kind:'trees',zone:'home',cuts:[256,3]},{kind:'trees',zone:'../x',cuts:[1,3]},{kind:'trees',zone:'home',cuts:[1,3],fell:'a'},{kind:'trees',zone:'home',cuts:[1,3,2,3],fell:1},{kind:'isle-ask',zone:'home'}])assert.equal(readTrees(bad),undefined)
})
