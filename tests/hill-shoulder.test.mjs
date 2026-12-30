import test from 'node:test'
import assert from 'node:assert/strict'
import {shoulderPosts} from '../src/world/homestead/hill-shoulder.ts'
import {highlandLevel} from '../src/world/homestead/highland.ts'
import {homeHeight,railLevel} from '../src/world/homes/home.ts'
import {rise,span} from '../src/world/harbor/harbor.ts'
import {railAt,railLength} from '../src/world/island-rail/line.ts'
import {inTunnel} from '../src/world/island-rail/grade.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'

const height=(x,z)=>homeHeight(x/span,z/span)*rise
test('the lawn runs on over the tunnel without a bay cut out of it',()=>{
 for(let x=-60;x<=-46;x+=1)for(let z=-90;z<=(x<-56?-66:-62.5);z+=1){
  if(x>-48.5&&z<-75)continue
  assert.ok(Math.abs(height(x,z)-highlandLevel)<.25,[x,z,height(x,z)].join());assert.ok(walkingGround('home',0,x,z)>6.6,[x,z].join())
 }
 assertHomeRoute({x:-52,z:-80},{x:-50,z:-64},'over the tunnel')
})
test('nobody walks through its rail, and the sleepers outside stay clear',()=>{
 const points=shoulderPosts
 for(let i=1;i<points.length;i++)for(let t=0;t<1;t+=.2){const [a,b]=points[i-1],[u,v]=points[i];assert.ok(!(walkingGround('home',0,a+(u-a)*t,b+(v-b)*t)>6.75),[a,b].join())}
 for(let s=0;s<railLength;s+=1){const p=railAt(s);if(!inTunnel(p.z)&&p.z<-50)assert.ok(Math.abs(height(p.x,p.z)-railLevel(s))<.3,[p.x,p.z].join())}
})
