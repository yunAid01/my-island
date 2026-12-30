import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'
import {wallSign} from '../../shops/shop-room.ts'
import {litGlass} from '../../parts/window-glow.ts'

// The household's 티볼리: a short, square little SUV with a two-tone roof,
// parked nose out in its own marked space.
const body=0xd8343a,roof=0xfff6e6,ink=0x1d1f27,glass=0x2f4152,metal=0xc9d0d8,white=0xfffdf4
type Side=readonly (readonly [along:number,up:number])[]
// A side view pushed across the car, narrower towards `top` by `lean`.
function slab(k:Joiner,c:number,side:Side,half:number,base=0,lean=0){
 const outline=new T.Shape(side.map(([z,y])=>new T.Vector2(z,y)))
 const g=new T.ExtrudeGeometry(outline,{depth:half*2-.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3})
 g.translate(0,0,-half+.05);g.rotateY(-Math.PI/2)
 const p=g.getAttribute('position');for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-lean*Math.max(0,p.getY(i)-base)))
 g.computeVertexNormals();k.put(g,c,0,0,0,undefined,.01);g.dispose()
}
function wheel(k:Joiner,x:number,z:number,out:number){
 k.pole(ink,x,.33,z,.33,.24,{rz:Math.PI/2});k.pole(metal,x+out*.11,.33,z,.21,.06,{rz:Math.PI/2})
 for(let i=0;i<5;i++){const a=i*1.257;k.box(0x7d8590,x+out*.15,.33+.11*Math.cos(a),z+.11*Math.sin(a),.02,.17,.05,{rx:a})}k.ball(metal,x+out*.16,.33,z,.04,.06,.06)
}
function tivoli(k:Joiner,g:T.Group){
 // Lower body with square shoulders, dark sills and arches, upright cabin.
 slab(k,body,[[-1.6,.34],[1.6,.34],[1.68,.55],[1.64,.92],[.78,1.03],[-1.62,1.05],[-1.68,.6]],.82)
 slab(k,ink,[[-1.62,.26],[1.62,.26],[1.7,.44],[-1.7,.44]],.84)
 slab(k,glass,[[-1.5,1.05],[.82,1.03],[.3,1.55],[-1.36,1.57]],.77,1.03,.26)
 slab(k,roof,[[-1.5,1.53],[.36,1.51],[.2,1.65],[-.5,1.7],[-1.42,1.66]],.72,1.5,.3)
 for(const s of [-1,1]){
  for(const z of [-1.02,1.05]){k.pole(ink,s*.76,.4,z,.43,.18,{rz:Math.PI/2});wheel(k,s*.76,z,s)}
  // Body-coloured pillars, the thick slanted one at the back most of all.
  k.box(body,s*.735,1.28,-1.13,.05,.55,.3,{rx:-.35,rz:s*.24});k.box(ink,s*.735,1.28,-.36,.04,.5,.08,{rz:s*.24});k.box(body,s*.72,1.28,.58,.05,.7,.07,{rx:-.78,rz:s*.2})
  k.box(ink,s*.835,.98,-.35,.03,.04,2.2);for(const z of [-.62,.34])k.box(metal,s*.84,.86,z,.03,.04,.18)
  k.ball(body,s*.93,1.12,.52,.12,.09,.07);k.box(metal,s*.58,1.72,-.55,.04,.05,1.4)
  // Slim angled headlamps, round fog lamps and tall tail lamps.
  const lamp=new T.Mesh(new T.BoxGeometry(.42,.13,.06));lamp.position.set(s*.54,.84,1.675);lamp.rotation.z=s*.14;litGlass(lamp,0xfff3c8,.2,1.2);g.add(lamp)
  k.box(ink,s*.54,.84,1.655,.5,.2,.05,{rz:s*.14});k.pole(0xfff0c0,s*.6,.5,1.72,.07,.04,{rx:Math.PI/2});k.box(0xff5a52,s*.66,.86,-1.67,.2,.3,.05)
 }
 k.box(ink,0,.86,1.66,.62,.07,.06);k.box(metal,0,.86,1.7,.16,.09,.03);k.box(ink,0,.56,1.69,1,.22,.05);for(let i=0;i<3;i++)k.box(0x4a4e5a,0,.49+i*.07,1.72,.9,.02,.02)
 for(const e of [-1,1])k.box(white,0,e>0?.68:.62,e*1.72,.46,.12,.03)
}
export function parking(k:Joiner,parent:T.Group,x:number){
 // Pale paving, painted lines, a wheel stop, and the sign.
 k.box(0x8f949c,x,.02,.05,4.6,.05,3.86,undefined,.01);for(const s of [-1,1])k.box(white,x+s*1.45,.05,.05,.1,.03,3.7,undefined,0);k.box(white,x,.05,-1.75,3,.03,.1,undefined,0)
 k.box(0xffd04f,x,.12,-1.85,1.9,.16,.18);for(const s of [-1,1])for(const i of [0,1])k.box(ink,x+s*(.3+i*.42),.12,-1.76,.16,.17,.02)
 k.pole(0x9aa3ad,x+2.05,1.15,1.4,.05,2.3);k.box(0x2f6fc4,x+2.05,2.42,1.4,.92,.78,.08)
 k.box(white,x+1.93,2.5,1.45,.09,.42,.02);k.box(white,x+2.04,2.67,1.45,.24,.08,.02);k.box(white,x+2.04,2.49,1.45,.24,.08,.02);k.box(white,x+2.15,2.58,1.45,.08,.24,.02)
 k.box(0x8e5a3c,x+2.05,1.82,1.4,1.22,.36,.07);wallSign(parent,'티볼리 주차장',1.16,.3,x+2.05,1.82,1.45,['#fff8ec','#2f6fc4','#2b3a55'])
 const car=new T.Group();car.position.set(x-.1,.04,.05);parent.add(car)
 k.within(x-.1,.04,.05,{},()=>tivoli(k,car))
}
