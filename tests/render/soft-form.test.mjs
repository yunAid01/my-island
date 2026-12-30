import test from 'node:test'
import assert from 'node:assert/strict'
import {ball,grow,limb,melt,sculpt} from '../../src/render/parts/soft-form.ts'
const edges=g=>{const n=new Map(),i=g.index.array;for(let f=0;f<i.length;f+=3)for(let k=0;k<3;k++){const a=i[f+k],b=i[f+(k+1)%3],key=a+'>'+b;n.set(key,(n.get(key)??0)+1)}return n}
test('parts melt into one closed skin that faces outwards and lies on the form',()=>{
 const form=melt(.15,ball(0,0,0,.5,.4,.4),limb([[.2,0,0],[.9,.4,.1]],[.15,.1])),g=sculpt([{form,paint:0xffffff}])
 const all=edges(g);for(const [key,n] of all){const [a,b]=key.split('>');assert.equal(n,1);assert.equal(all.get(b+'>'+a),1,'no open edge')}
 const p=g.attributes.position,m=g.attributes.normal
 let volume=0;const i=g.index.array,v=k=>[p.getX(k),p.getY(k),p.getZ(k)]
 for(let f=0;f<i.length;f+=3){const [a,b,c]=[v(i[f]),v(i[f+1]),v(i[f+2])];volume+=(a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6}
 assert.ok(volume>.3&&volume<.5,String(volume))
 for(let k=0;k<p.count;k+=7){assert.ok(Math.abs(form(...v(k)))<.006);assert.ok(Math.abs(Math.hypot(m.getX(k),m.getY(k),m.getZ(k))-1)<1e-5)}
})
test('a garment is cut exactly along its outline and hemmed inwards',()=>{
 const body=ball(0,0,0,.4),worn=sculpt([{form:grow(body,.04),within:(_x,y)=>y+.05,lip:.05,paint:1}])
 const p=worn.attributes.position,edge=[];let deepest=1
 for(let k=0;k<p.count;k++){const r=Math.hypot(p.getX(k),p.getY(k),p.getZ(k));assert.ok(p.getY(k)<-.05+.012,'nothing above the outline');deepest=Math.min(deepest,r);if(r>.43&&p.getY(k)>-.056)edge.push(p.getY(k))}
 assert.ok(edge.length>40);for(const y of edge)assert.ok(Math.abs(y+.05)<.007,String(y))
 assert.ok(deepest<.4,'the hem reaches into the body')
})
