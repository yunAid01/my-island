import test from 'node:test'
import assert from 'node:assert/strict'
import {bedRoom,onIslet,othersGround} from '../../src/world/farming/home-beds.ts'
import {awayLimit,freeLimit,isletLimit,regionLimit,validFreePlots} from '../../src/world/farming/free-farm-save.js'
import {canTill,expandFree,tendFree} from '../../src/world/farming/free-farm.ts'
import {coversBed} from '../../src/world/farming/common-farm-obstacle.ts'
import {savedIn,toWorld} from '../../src/world/homestead/isle-frame.ts'
import {capes,capeAt} from '../../src/world/homestead/capes.ts'
import {homeSites} from '../../src/world/homestead/sites.ts'
import {clearTownGround} from '../../src/world/plaza/new-town.ts'
import {settlement} from '../../src/world/land/settlement.ts'
import {validProfile} from '../../server/profile-state.js'
import {buildSite} from '../../src/world/build/site.ts'
import {grid} from '../../src/world/build/pieces.ts'
import {kindOf} from '../../src/world/build/kinds.ts'
import {workCode,works} from '../../src/world/build/works.ts'
import {settle,tryPiece} from '../../src/world/build/rules.ts'

// Every cell of the ground takes long to ask; a share of the grid tells as much.
const soil=(role,step=9,most=Infinity,s=settlement(null))=>{
 const c=capes[role],out=[]
 for(let z=Math.round((c.z-75)/3)*3;z<c.z+75;z+=step)for(let x=Math.round((c.x-80)/3)*3;x<c.x+80&&out.length<most;x+=step){
  const p=capeAt(x,z)===role?savedIn('home',{x,z}):undefined
  if(p&&canTill(s,'home',0,p))out.push(p)
 }
 return out
}
const bed=(p,region='home')=>({region,seed:0,x:p.x,z:p.z,crop:-1,watered:-1,dug:true})
test('every home islet is farmland from shore to shore, and what is planted there stays',()=>{
 for(const role of [0,1,2,3]){
  const cells=soil(role)
  assert.ok(cells.length>38,role+' '+cells.length)
  const s={decor:[],seeds:[0,0,0,0],freePlots:cells.map(bed)}
  assert.equal(clearTownGround(s),0)
 }
})
test('an islet holds 48 beds of its own and leaves the main island and the voyages theirs',()=>{
 const s=settlement(null),cells=soil(0,3,isletLimit+1)
 for(const p of cells.slice(0,isletLimit))assert.ok(tendFree(s,'home',0,p,'dig',0,0))
 assert.equal(tendFree(s,'home',0,cells[isletLimit],'dig',0,0),false)
 s.miles=900
 assert.equal(expandFree(s,'home',0,cells[isletLimit-1],'south'),false)
 const main={x:-30,z:-42}
 assert.ok(!onIslet(main)&&canTill(s,'home',0,main))
 for(let i=0;i<regionLimit;i++)s.freePlots.push(bed({x:-33+i*3,z:-60}))
 assert.equal(canTill(s,'home',0,main),false,'the main island keeps its twelve')
 assert.ok(validFreePlots(s.freePlots))
 for(const id of ['lava','sky','ice'])for(let i=0;i<regionLimit;i++)s.freePlots.push(bed({x:i*3,z:0},id))
 assert.equal(s.freePlots.length,freeLimit);assert.ok(validFreePlots(s.freePlots))
 assert.equal(bedRoom(s.freePlots,'amazon',0,{x:0,z:0}).free,0,'voyages share '+awayLimit)
 const state={version:1,role:0,home:s,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}}
 assert.ok(validProfile(state,0),'the server keeps a full farm')
 assert.deepEqual(settlement(JSON.stringify(s)).freePlots,s.freePlots)
 assert.equal(validFreePlots([...s.freePlots,bed({x:3,z:0},'moon')]),false)
 assert.equal(validFreePlots(Array.from({length:13},(_,i)=>bed({x:i*3,z:0},'lava'))),false)
})
test('only its owner breaks new ground on an islet; the main island is for all',()=>{
 const h=homeSites[2]
 assert.equal(othersGround(2,4,h.x,h.z),false)
 for(const role of [0,1,3])assert.ok(othersGround(role,4,h.x,h.z))
 assert.equal(othersGround(0,4,0,0),false)
 // The yard on the hill has an owner only where a fifth member lives.
 assert.deepEqual([[0,4],[0,5],[4,5]].map(([r,n])=>othersGround(r,n,48,-138)),[false,true,false])
})
test('walls, paving and beds keep out of each other, whichever came first',()=>{
 const p=soil(0,9).find(p=>{const q=toWorld(p.x,p.z),h=homeSites[0];return Math.hypot(q.x-h.x,q.z-h.z)>16}),at=toWorld(p.x,p.z),plots=[bed(p)]
 const w={role:0,ground:()=>0,blocked:()=>false,people:[],beds:(x,z)=>coversBed(plots,'home',0,x,z)}
 const piece=(code,dx,dz,turn=0)=>grid(0,{code,tint:0,x:at.x+dx,z:at.z+dz,turn})
 for(const code of [0,7,18,21,128,320+1,320+2])assert.ok(tryPiece(buildSite(w.ground),w,piece(code,.4,.3)).error,kindOf(code).name)
 for(const turn of [0,45,90])assert.ok(tryPiece(buildSite(w.ground),w,piece(0,.8,0,turn)).error)
 // A fence can stand right round the bed.
 for(const [dx,dz,turn] of [[0,1.6,0],[0,-1.6,0],[1.6,0,90],[-1.6,0,90]])assert.equal(tryPiece(buildSite(w.ground),w,piece(0,dx,dz,turn)).error,'')
 // A thin fence anywhere across the soil stops the spade.
 for(let d=-1.1;d<=1.1;d+=.1)for(const turn of [0,90]){
  const site=buildSite(w.ground,[turn?piece(0,d,0,90):piece(0,0,d)])
  assert.equal(canTill(settlement(null),'home',0,p,(x,z)=>site.blocked(x,z)),false,d.toFixed(1)+' '+turn)
 }
 // What falls when its support goes does not land on a bed.
 const wall=piece(7,0,2),tower=piece(10,0,2),site=buildSite(w.ground,[wall,tower])
 const r=settle({...w,beds:(x,z)=>Math.hypot(x-tower.x,z-tower.z)<.6},[tower],site)
 assert.deepEqual([r.kept.length,r.back.length],[0,1])
})
test('nothing from 꾸익 건설 that stands on land goes over a bed',()=>{
 const p=soil(0,9,1)[0],at=toWorld(p.x,p.z),w={role:0,ground:()=>0,blocked:()=>false,people:[],beds:(x,z)=>coversBed([bed(p)],'home',0,x,z)}
 const land=works.map((_,i)=>workCode+i).filter(code=>!kindOf(code).wet)
 assert.ok(land.length>2)
 for(const code of land)assert.equal(tryPiece(buildSite(w.ground),w,grid(0,{code,tint:0,x:at.x+.4,z:at.z+.3,turn:0})).error,'밭이 있는 자리야. 조금 떨어뜨려 줘.',kindOf(code).name)
})
