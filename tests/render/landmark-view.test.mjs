import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,OrthographicCamera,Vector3} from 'three'
import {landmarkView} from '../../src/render/quests/landmark-view.ts'

test('the front of the landmark, its high ornament and the walker fit in both views',()=>{
 for(const [w,h] of [[390,844],[1280,800],[768,1024]]){
  const a=w/h,top=(a<1?Math.max(6.6,4.45/a):5.35)*1.85
  for(const lens of [new PerspectiveCamera(43,a,.1,360),new OrthographicCamera(-top*a,top*a,top,-top,.1,90)]){
   const site={x:4,y:8,z:-29,goal:{x:4,z:-22.7}}
   const foot=new Vector3(site.goal.x,7.8,site.goal.z)
   const aim=landmarkView(lens,site,foot,foot,a)
   lens.lookAt(aim)
   lens.updateMatrixWorld()
   for(const point of [foot,new Vector3(4,22.26,-29),new Vector3(-1,8,-25.5),new Vector3(9,8,-25.5)]){
    const {x,y}=point.clone().project(lens)
    assert.ok(Math.abs(x)<.97&&Math.abs(y)<.91,[w,lens.type,x,y].join('/'))
   }
   for(const edge of [[4,-34],[13,-23],[4,-11]]){
    const distant=new Vector3(edge[0],8,edge[1])
    const previous=lens.position.clone()
    assert.equal(landmarkView(lens,site,distant,distant,a),distant)
    assert.ok(previous.equals(lens.position))
   }
  }
 }
})
