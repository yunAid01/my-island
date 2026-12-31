import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {angling} from '../../../src/render/fishing/angling/angling.ts'
import {lurking} from '../../../src/render/fishing/angling/lurking.ts'
import {Nibbles} from '../../../src/world/fishing/encounter/nibbles.ts'

test('the casting camera stands behind the angler and keeps the float clear of the head',async()=>{
 const {PerspectiveCamera,Vector3:V}=await import('three')
 const {frameCast,watchCast}=await import('../../../src/render/fishing/angling/fishing-view.ts')
 for(const aspect of [16/9,390/844])for(const yaw of [0,2.1]){
  const lens=new PerspectiveCamera(43,aspect,.1,360),shot={x:3,y:1,z:-2,yaw,water:.6,distance:3.45}
  lens.position.set(9,9,9);watchCast(shot);frameCast(lens,.016)
  for(let i=0;i<80;i++)frameCast(lens,.05)
  const behind=(lens.position.x-3)*Math.sin(yaw)+(lens.position.z+2)*Math.cos(yaw)
  assert.ok(behind<-.5)
  lens.updateMatrixWorld()
  const head=new V(3,3.35,-2)
  const seen=(ahead,side)=>{
   const p=new V(3+Math.sin(yaw)*ahead-Math.cos(yaw)*side,.65,-2+Math.cos(yaw)*ahead+Math.sin(yaw)*side),on=p.clone().project(lens)
   assert.ok(Math.abs(on.x)<.9&&on.y<.85&&on.y>-.2,'above the hint and inside the screen '+aspect+' '+on.toArray())
   // The line of sight passes the big head with room to spare.
   const way=p.sub(lens.position).normalize(),to=head.clone().sub(lens.position)
   assert.ok(to.clone().sub(way.multiplyScalar(to.dot(way))).length()>1.1,'the head never hides it')
  }
  seen(3.45,0);for(const side of [-1,0,1])seen(3.45+2*Math.cos(.7*side),2*Math.sin(.7*side))
  watchCast()
  const before=lens.position.clone()
  for(let i=0;i<80;i++){lens.position.set(0,9,9);frameCast(lens,.05)}
  assert.ok(lens.position.distanceTo(before)>1,'hands the camera back afterwards')
  assert.ok(lens.position.distanceTo(new V(0,9,9))<.01)
 }
})

test('while the camera swings over, float, rings and angler never leave the picture, whichever way one faces',async()=>{
 const {PerspectiveCamera,Vector3:V}=await import('three')
 const {frameCast,watchCast}=await import('../../../src/render/fishing/angling/fishing-view.ts')
 for(const aspect of [320/568,390/844,768/1024,844/390,16/9])for(let yaw=0;yaw<6.2;yaw+=Math.PI/6){
  const lens=new PerspectiveCamera(43,aspect,.1,360),far=Math.max(15.6,12.6/aspect),walk=()=>{lens.position.set(.5*far,2.5+.55*far,.67*far);lens.lookAt(0,2.5,0)}
  watchCast({x:0,y:1.4,z:0,yaw,water:0,distance:3.45})
  for(let i=0;i<90;i++){
   walk();frameCast(lens,1/60);lens.updateMatrixWorld()
   const x=3.45*Math.sin(yaw),z=3.45*Math.cos(yaw)
   for(const p of [[x+.8,0,z],[x-.8,0,z],[x,0,z+.8],[x,0,z-.8],[0,2.8,0],[0,1.4,0]]){
    const on=new V(...p).project(lens);assert.ok(Math.abs(on.x)<.95&&Math.abs(on.y)<.95,[aspect,yaw,i,...on].join())
   }
  }
  watchCast();for(let i=0;i<120;i++){walk();frameCast(lens,.05)}
 }
})

test('the shot takes the shoulder nothing stands behind, and clips what is left',async()=>{
 const T=await import('three'),{clearestStance,frameCast,watchCast}=await import('../../../src/render/fishing/angling/fishing-view.ts')
 const lens=new T.PerspectiveCamera(43,16/9,.1,360),shot={x:0,y:0,z:0,yaw:0,water:0,distance:3.45}
 const wall=(x,z=-3.4,w=2.6)=>{const scene=new T.Scene(),m=new T.Mesh(new T.BoxGeometry(w,7,.4),new T.MeshBasicMaterial());m.position.set(x,3,z);scene.add(m);scene.updateMatrixWorld(true);return scene}
 assert.equal(clearestStance({...shot,scene:new T.Scene()},lens),1)
 // Facing +z the rod shoulder is towards -x.
 assert.equal(clearestStance({...shot,scene:wall(-2)},lens),1,'what is not drawn does not count')
 assert.notEqual(clearestStance({...shot,scene:wall(-3,.9,5)},lens),1)
 watchCast();for(let i=0;i<90;i++)frameCast(lens,.05)
 watchCast({...shot,scene:wall(0)});for(let i=0;i<90;i++)frameCast(lens,.05)
 lens.updateMatrixWorld()
 const depth=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(lens.matrixWorldInverse).z*-1
 assert.ok(depth(-1.8,5.2,-.6)<lens.near,'an awning over you is not drawn')
 for(const p of [[0,2.6,-.6],[-.8,1.4,-.5],[.8,1.4,-.5]])assert.ok(depth(...p)>lens.near,'you are always whole')
 watchCast();for(let i=0;i<120;i++)frameCast(lens,.05);assert.equal(lens.near,.1)
})

test('a shadow as big as the fish swims up nose first, the float only goes under on the plunge, and a scared fish darts off',()=>{
 const scene=new Scene(),actor=new Group(),rod=angling(scene),track=lurking();scene.add(actor)
 const at=name=>{scene.updateMatrixWorld(true);return scene.getObjectByName(name).getWorldPosition(new Vector3())}
 const show=(cast,name,phase,start,t)=>rod(actor,phase,t-start,0,0,4,'',false,undefined,undefined,undefined,track(cast,name,phase,t-start,t))
 const cast=new Nibbles(0,.37,'legend'),shadow=()=>scene.getObjectByName('cast-shadow'),gap=()=>Math.hypot(at('cast-shadow').x-at('cast-float').x,at('cast-shadow').z-at('cast-float').z)
 assert.ok(cast.feints.includes(1))
 show(cast,'귤빛돔','cast',0,.3);assert.equal(shadow().visible,false)
 show(cast,'귤빛돔','wait',.7,.75);const far=gap(),small=shadow().scale.x
 let lowest=1
 for(let t=.75;t<cast.bite;t+=1/60){show(cast,'귤빛돔','wait',.7,t);assert.equal(shadow().visible,true);assert.equal(scene.getObjectByName('cast-catch').visible,false);lowest=Math.min(lowest,at('cast-float').y)}
 assert.ok(gap()<far-1,'it comes to the bait')
 show(cast,'귤빛돔','bite',cast.bite,cast.bite+.1)
 assert.ok(at('cast-float').y<lowest-.1,'even the hardest feint stays above the plunge '+lowest)
 show(null,'귤빛돔','miss',9,9.4);assert.ok(gap()>2&&shadow().material.opacity<.4)
 show(null,undefined,'miss',9,10);assert.equal(shadow().visible,false)
 const whale=new Nibbles(20,.37,'legend');show(whale,'돌묵상어','wait',20.7,20.8);assert.ok(shadow().scale.x>small*1.5,'the size shows before the catch')
 rod(actor,'idle',0,0,0);assert.equal(shadow().visible,false)
})
