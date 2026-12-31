import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {projectFiles,generatedFiles} from '../../tools/repo-map.mjs'
import {menuSoundOn} from '../../src/render/hud/ui-feel.ts'
import {nearest,neighbour} from '../../src/render/hud/arrow-pick.ts'
import {namedKeys,walkKeys} from '../../src/render/hud/key-legend.ts'
import {beltAngle,beltReach} from '../../src/render/forge/hand-tools.ts'
import {trayOrder,pinnedMenu} from '../../src/render/hud/hud-tray.ts'
import {playOrder} from '../../src/render/hud/play-bar.ts'
import {arc,pocketSpaces,pocketRows} from '../../src/render/pocket/pocket.ts'
import {propKinds,propPhoto,furniturePhoto} from '../../src/render/icons/prop-photo.ts'
import {bagLook,bagMenus} from '../../src/render/hud/bag-look.ts'
import {recipes} from '../../src/world/homes/yard.ts'
import {furnishings} from '../../src/world/furniture/furniture.ts'
import {order} from '../../src/world/wardrobe/bag.ts'

test('the big aquarium and the fish study never get the opaque menu paper',()=>{
 const papers=[...bagLook.matchAll(/^(html body dialog:is\([^{]*)\{[^}]*background:#fffaea/gm)].map(m=>m[1])
 assert.equal(papers.length,1)
 for(const scene of ['.oceanView','.fishStudy'])assert.ok(papers[0].includes(scene),scene+' shows the 3D scene behind it')
})
test('arrow keys move to the item in that direction and stop at the edge',()=>{
 const boxes=[0,1,2,3,4,5].map(i=>({left:i%3*70,top:Math.floor(i/3)*70,width:60,height:60}))
 assert.equal(neighbour(boxes[0],boxes,1,0),1)
 assert.equal(neighbour(boxes[1],boxes,0,1),4)
 assert.equal(neighbour(boxes[5],boxes,-1,0),4)
 assert.equal(neighbour(boxes[2],boxes,1,0),-1)
})
test('a list below a corner button is reached loosely, and a redrawn page keeps the place',()=>{
 const close={left:400,top:0,width:40,height:40},rows=[0,1].map(i=>({left:0,top:90+i*50,width:200,height:40}))
 assert.equal(neighbour({...rows[0],top:600},[close],1,0),-1,'a corner far above is not to the right')
 assert.equal(neighbour(close,rows,0,1),-1);assert.equal(neighbour(close,rows,0,1,true),0)
 assert.equal(nearest(rows[1],[close,...rows]),2)
})
test('the key strip keeps its order and only dims what does nothing now',()=>{
 const moments=[{},{use:true,tool:true},{indoors:true},{fishing:true},{strolling:true}],order=l=>l.map(h=>h.key).join()
 for(const m of moments)assert.equal(order(walkKeys(m)),order(walkKeys({})))
 const off=(m,key)=>!!walkKeys(m).find(h=>h.key===key).off
 assert.ok(off({},'F')&&!off({tool:true},'F')&&off({indoors:true},'M')&&!off({indoors:true,use:true},'Space'))
 assert.deepEqual(namedKeys('방향키 옮기기|R 돌리기'),[{key:'방향키',does:'옮기기'},{key:'R',does:'돌리기'}])
})
test('the tool ring starts at the top and keeps its circles apart',()=>{
 const spots=order.map((_,i)=>[beltReach*Math.sin(beltAngle(i,order.length)),-beltReach*Math.cos(beltAngle(i,order.length))])
 assert.ok(Math.abs(spots[0][0])<1e-9&&spots[0][1]<0)
 assert.ok(spots[1][0]>0,'clockwise')
 for(const [i,a] of spots.entries())for(const b of spots.slice(i+1))assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>1.25)
})
test('bag rows hang evenly on both layouts and the free dots fill them',()=>{
 for(const columns of [8,5]){
  const row=Array.from({length:columns},(_,i)=>arc(i,columns))
  assert.deepEqual(row,row.toReversed())
  assert.ok(row[0]>row[columns>>1])
  assert.ok(pocketSpaces>=columns*4)
 }
})
test('a light bag leaves room for its shortcuts and every item stays reachable as it fills',()=>{
 assert.equal(pocketRows(8,5),3)
 assert.equal(pocketRows(8,8),3)
 for(const columns of [5,8])for(const count of [15,16,20,21,26,33]){
  assert.ok(pocketRows(count,columns)*columns>=count)
 }
})
test('every menu button in the drawer or beside the pet orders still exists in the page, once',()=>{
 const all=[...trayOrder,...playOrder]
 const sources=['web/index.html','src/main.ts',...['graphics-quality','port-guide','isle-map','island-hud','life'].map(n=>'src/render/'+n+'.ts')]
  .map(f=>{try{return readFileSync(f,'utf8')}catch{return ''}}).join('\n')
 assert.equal(new Set(all).size,all.length)
 for(const id of ['residents','quests','fish','zoom','switch','leave'])assert.ok(all.includes(id)&&sources.includes(id),id)
})
test('blocked storage falls back to a folded menu with sound',()=>{
 const blocked=()=>{throw Error('denied')}
 assert.equal(pinnedMenu(blocked),false)
 assert.equal(pinnedMenu(()=>'1'),true)
 assert.equal(menuSoundOn(blocked),true)
 assert.equal(menuSoundOn(()=>'0'),false)
})
test('each prop and piece of furniture has its own photograph',()=>{
 for(const {kind} of recipes)assert.ok(propKinds.includes(kind),kind)
 const icons=[...propKinds.map(propPhoto),...furnishings.map((_,i)=>furniturePhoto(i))]
 assert.equal(new Set(icons).size,propKinds.length+furnishings.length)
 for(const file of ['tool','prop'])assert.match(readFileSync(`src/render/icons/${file}-atlas.ts`,'utf8'),/data:image\/webp;base64,.{9000}/)
})
test('every menu dressed like the bag exists, and card tables keep their own stage',()=>{
 const generated=generatedFiles()
 const page=['web/index.html',...projectFiles().filter(f=>(f.startsWith('src/render/')||f.startsWith('src/app/'))&&f.endsWith('.ts')&&f!=='src/render/hud/bag-look.ts'&&!generated.has(f))].map(f=>readFileSync(f,'utf8')).join('\n')
 assert.equal(new Set(bagMenus).size,bagMenus.length)
 for(const id of bagMenus)assert.match(page,new RegExp(`id\\s*=\\s*['"]${id}['"]`),id)
 for(const id of ['neighborPanel','guideTalk','bottaVisit','teaTalk','cottageActivity','futureCity','chatPanel'])assert.ok(bagLook.includes('#'+id),id)
 assert.ok(bagLook.includes(':not(.at-table)')&&bagLook.includes('#game .speech'))
})
