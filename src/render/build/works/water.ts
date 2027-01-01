import * as T from 'three'
import {railJoiner,hoop,turned,panes,star,cut} from '../../island-rail/parts.ts'
import {fountainShape,poolShape} from '../../../world/build/rides-more.ts'
import {moving} from './moving.ts'
import {warm} from './spring.ts'

const white=0xfff8ec,gold=0xf0b94a,tau=Math.PI*2
let clear:T.MeshStandardMaterial|undefined
const falling=()=>clear??=new T.MeshStandardMaterial({name:'works-water',color:0xd6f4f5,roughness:.35,emissive:0x3d7f8a,emissiveIntensity:.25,transparent:true,opacity:.72,depthWrite:false})
function surface(r:number,y:number){const m=new T.Mesh(new T.CircleGeometry(r,32).rotateX(-Math.PI/2),warm());m.position.y=y;m.name='works-pool';m.renderOrder=2;return m}
export function poolModel(){
 const k=railJoiner(1251),root=new T.Group(),{r,rim,water,tubes}=poolShape
 turned(k,0xe6d3b4,0,0,0,[[r+.14,-.5],[r+.14,.08],[r,.1]],44);turned(k,0xf7efe0,0,0,0,[[r+.05,0],[r+.05,rim-.06]],44)
 // Tiles in two blues on the inside, and a wave of them round the outside.
 turned(k,0x7cc4d4,0,0,0,[[r-.2,rim],[r-.2,.06],[0,.06]],44)
 for(let i=0;i<36;i++){const a=i/36*tau;k.box(i%2?0x6fbccb:0xbfe3ea,(r+.06)*Math.sin(a),.34+(i%2?.05:-.05),(r+.06)*Math.cos(a),.36,.2,.05,{ry:a})}
 for(let i=0;i<28;i++){const a=(i+.5)/28*tau;k.box(i%2?0xfff8ec:0xf6b9a8,(r-.06)*Math.sin(a),rim-.02,(r-.06)*Math.cos(a),.61,.1,.4,{ry:a},.02)}
 k.within(0,.07,0,{rx:-Math.PI/2},()=>cut(k,0xbfe8ee,star(1.2,.5),0,.02,0))
 // A little ladder, a towel over the edge and a parasol on its own foot.
 k.within(0,0,r-.06,{},()=>{for(const s of [-1,1]){k.tube(0xc9d2d5,.035,[[s*.24,.1,-.3],[s*.24,.95,-.28],[s*.24,1.02,-.05],[s*.24,.9,.2],[s*.24,-.1,.24]],7)}for(const y of [.18,.4])k.box(0xc9d2d5,0,y,.23,.5,.04,.1)})
 k.within((r-.06)*Math.sin(2.1),rim+.05,(r-.06)*Math.cos(2.1),{ry:2.1},()=>{for(let i=0;i<5;i++)k.box(i%2?white:0xf08a94,-.28+i*.14,0,0,.14,.035,.46);for(let i=0;i<5;i++)k.box(i%2?white:0xf08a94,-.28+i*.14,-.19,.235,.14,.4,.035)})
 const px=(r-.06)*Math.sin(-2.3),pz=(r-.06)*Math.cos(-2.3);k.pole(white,px,1.5,pz,.045,2.9);for(let i=0;i<10;i++){const g=new T.ConeGeometry(1.15,.5,2,1,false,i/10*tau,tau/10);k.put(g,i%2?white:0xf6b04f,px,2.85,pz,undefined,0);g.dispose()}k.ball(gold,px,3.14,pz,.07)
 root.add(k.bake('isle-work-pool',true));root.add(surface(r-.18,water))
 for(let i=0;i<tubes;i++)root.add(moving('tube',i,ring(i)))
 const d=railJoiner(1259),y=0xffd34f;d.ball(y,0,.12,0,.24,.17,.3);d.ball(y,0,.38,.14,.17,.16,.16);d.cone(y,0,.24,-.3,.09,.2,{rx:-.9});d.ball(0xf08a3c,0,.35,.31,.08,.035,.08);for(const s of [-1,1]){d.ball(0x3c3a42,s*.08,.43,.27,.026);d.ball(0xffc531,s*.22,.16,-.03,.06,.1,.17)}
 root.add(moving('duck',0,d.bake('isle-pool-duck')));return root
}
const built:T.Mesh[]=[]
function ring(i:number){
 if(built[i])return built[i]!.clone()
 const k=railJoiner(1253+i),[a,b]=[[0xf08a94,white],[0xf6c14f,white],[0x86c9b5,white],[0x9b92d6,0xfdeec2]][i]!,n=12
 for(let j=0;j<n;j++){const g=new T.TorusGeometry(.5,.18,9,4,tau/n);k.put(g,j%3?a!:b!,0,.04,0,{rx:Math.PI/2,ry:0,rz:j*tau/n},0);g.dispose()}
 // A soft net across the hole carries whoever sits in it.
 turned(k,b!,0,-.02,0,[[0,0],[.36,.02],[.36,.05],[0,.03]],20);for(const s of [-1,1])k.tube(white,.03,[[s*.64,.12,.18],[s*.76,.16,0],[s*.64,.12,-.18]],5)
 return built[i]=k.bake('isle-pool-tube-'+i,true)
}
export function fountainModel(){
 const k=railJoiner(1261),root=new T.Group(),{r,rim,water,bowl}=fountainShape,stone=0xf3ead9,shade=0xdccfb8
 turned(k,shade,0,0,0,[[r+.2,-.5],[r+.2,.08],[r+.08,.12]],8,{ry:Math.PI/8});turned(k,stone,0,0,0,[[r+.06,.1],[r-.02,.34],[r+.1,rim-.1],[r+.12,rim],[r-.24,rim],[r-.28,rim-.1],[r-.3,.05],[0,.05]],40)
 for(let i=0;i<8;i++){const a=i/8*tau;k.within((r+.04)*Math.sin(a),.28,(r+.04)*Math.cos(a),{ry:a},()=>{cut(k,gold,star(.14,.5),0,.04)})}
 turned(k,stone,0,0,0,[[.55,.05],[.5,.2],[.24,.36],[.17,.7],[.24,1],[.2,1.12],[.5,1.24],[.92,1.44],[1,1.56],[.9,1.57],[.5,1.36],[0,1.34]],30)
 hoop(k,gold,0,1.56,0,.97,.035,{rx:Math.PI/2});hoop(k,gold,0,1,0,.23,.035,{rx:Math.PI/2})
 turned(k,stone,0,0,0,[[.16,1.34],[.1,1.6],[.13,1.95],[.2,2.05],[0,2.1]],16);for(let i=0;i<4;i++){const a=(i+.5)*tau/4;k.ball(0xf7b9c4,(r-.1)*Math.sin(a),rim+.06,(r-.1)*Math.cos(a),.09,.05,.09);k.ball(0xffd36a,(r-.1)*Math.sin(a),rim+.1,(r-.1)*Math.cos(a),.035)}
 for(const [x,z,s] of [[-1.25,.9,.2],[1.4,-.75,.17],[.9,1.3,.15]] as const){turned(k,0x7db56a,x,water+.015,z,[[0,-.004],[s,-.004],[s,.012],[0,.012]],14);k.ball(0xf7b9c4,x+.03,water+.06,z,.06,.05,.06)}
 root.add(k.bake('isle-work-fountain',true));root.add(surface(r-.27,water),surface(.9,bowl))
 const tubes:T.BufferGeometry[]=[]
 // Water over the lip of the bowl, and a crown of it from the top.
 const fall=(path:readonly (readonly [number,number,number])[],w:number)=>{const q=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),9,w,6);tubes.push(q)}
 for(let i=0;i<10;i++){const a=i/10*tau,s=Math.sin(a),c=Math.cos(a);fall([[.94*s,1.2,.94*c],[1.07*s,1.16,1.07*c],[1.17*s,.7,1.17*c],[1.22*s,0,1.22*c]],.055)}
 root.add(moving('jet',0,jet(tubes.splice(0))))
 for(let i=0;i<7;i++){const a=i/7*tau,s=Math.sin(a),c=Math.cos(a);fall([[.08*s,.5,.08*c],[.24*s,.98,.24*c],[.48*s,.8,.48*c],[.62*s,.02,.62*c]],.035)}
 root.add(moving('jet',1,jet(tubes.splice(0))))
 const n=railJoiner(1267),glow=panes();cut(n,gold,star(.42,.5),-.07,.14);n.pole(gold,0,-.5,0,.03,.5)
 const top=moving('starlet',0,n.bake('isle-fountain-star'));glow.flat(star(.3,.5),0,0,.075);glow.flat(star(.3,.5),0,0,-.075,Math.PI);glow.light(top,0xffe39a,.45,2);top.traverse(o=>{o.name='moving'});root.add(top)
 return root
}
function jet(list:T.BufferGeometry[]){const k=railJoiner(1);for(const g of list){k.put(g,0xffffff,0,0,0,undefined,0);g.dispose()}const m=k.bake('works-water');m.material=falling();m.renderOrder=3;return m}
