import test from 'node:test'
import assert from 'node:assert/strict'
import {layPath,pathField} from '../../src/render/stone-path/stone-path.ts'
import {districtLane,districtLanes} from '../../src/world/harbor/harbor-district.ts'

test('open lawn is skipped, yet every stone and rim lies where the field says',()=>{
 let asked=0
 const swell=(_,z)=>1.2+.4*Math.sin(z/9),lane=[[-60,-40],[-20,-6],[30,2],[62,44]]
 const field=pathField([{line:lane,half:swell,most:1.6},{line:[[-20,-6],[-24,50]],half:1.1}],[(x,z)=>Math.hypot(x-40,z+30)-6])
 const slow=pathField([{line:lane,half:swell},{line:[[-20,-6],[-24,50]],half:1.1}],[(x,z)=>Math.hypot(x-40,z+30)-6])
 for(let i=0;i<4000;i++){const x=(i*7.31)%150-75,z=(i*3.77)%130-65;assert.equal(field(x,z),slow(x,z))}
 const step=.5,p=layPath((x,z)=>{asked++;return field(x,z)},{x0:-70,x1:70,z0:-60,z1:60},step)
 assert.ok(asked<281*241/2)
 for(const [x,z] of p.loops.flat())assert.ok(Math.abs(field(x,z))<.12)
 // The paved area is the area where the field is negative.
 let paved=0,inside=0
 for(let i=0;i<p.index.length;i+=3){const [a,b,c]=p.index.slice(i,i+3).map(k=>p.at[k]);paved+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2}
 for(let x=-70;x<70;x+=.25)for(let z=-60;z<60;z+=.25)if(field(x,z)<0)inside+=.0625
 assert.ok(Math.abs(paved-inside)<inside*.01,paved+' '+inside)
})
test('a district lane is still felt to its full width',()=>{
 const [a,b]=districtLanes[1],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l]
 assert.ok(districtLane(x+n[0]*1.2,z+n[1]*1.2)&&districtLane(x+n[0]*2.3,z+n[1]*2.3,2.4))
})
