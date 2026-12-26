import * as T from 'three'
import type {DesignerOutfit} from '../../../world/designer-clothes.ts'
import {tailored} from '../../tailoring.ts'
import {shape,group} from '../../toys.ts'
import {piping,button} from '../geometry.ts'
import {carve} from '../../carvings.ts'
const ivory=0xfff8eb
function top(p:T.Group,o:DesignerOutfit,height=.61,y=.61){
 tailored(p,'shirt',o.color,0,y,0,.855,height,.663)
}
type Rows=readonly (readonly [number,number])[]
// Full hem with soft pleats, narrower at the waist and shoulder. The seated
// cut lays the same cloth across the existing bent knees, not the body rig.
const peachRows:Rows=[[.14,.535],[.165,.568],[.215,.575],[.29,.54],[.36,.466],[.425,.405],[.49,.36],[.54,.32]]
const peachLap:Rows=[[.20,.67],[.24,.70],[.30,.68],[.37,.64],[.43,.60],[.50,.55],[.56,.44],[.615,.32]]
const flowerRows:Rows=[[.11,.47],[.14,.49],[.23,.47],[.33,.415],[.43,.354],[.52,.33],[.69,.334],[.80,.36],[.84,.30]]
const flowerLap:Rows=[[.20,.66],[.24,.70],[.30,.68],[.37,.64],[.43,.60],[.50,.55],[.56,.44],[.615,.32],[.69,.334],[.80,.36],[.84,.30]]
function clothRadius(rows:Rows,y:number){
 for(let i=1;i<rows.length;i++)if(y<=rows[i]![0]){
  const [a,r]=rows[i-1]!,[b,s]=rows[i]!
  return T.MathUtils.lerp(r,s,T.MathUtils.clamp((y-a)/(b-a),0,1))
 }
 return rows.at(-1)![1]
}
const folded=(r:number,y:number,a:number)=>r*(1+(.013+.024*(1-T.MathUtils.smoothstep(y,.14,.58)))*Math.cos(8*a+.15*Math.sin(3*a)))
// One closed cloth shell with eight gentle folds and millimetre-thick hem.
function skirt(p:T.Group,color:number,rows:Rows,depth=.91){
 const n=48,pos:number[]=[],indices:number[]=[]
 const path=[...rows,...rows.slice().reverse().map(([y,r])=>[y+.009,r-.012] as [number,number])]
 path.forEach(([y,r],i)=>{for(let j=0;j<n;j++){
  const a=j/n*Math.PI*2,k=i*n+j,l=i*n+(j+1)%n,fold=folded(r,y,a)
  pos.push(fold*Math.sin(a),y,fold*depth*Math.cos(a)-.014)
  if(i)indices.push(k-n,l-n,k,k,l-n,l)
 }})
 for(let j=0;j<n;j++){const a=(path.length-1)*n+j,b=(path.length-1)*n+(j+1)%n;indices.push(a,b,j,j,b,(j+1)%n)}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();shape(p,g,color,0,0,0)
}
function ribbon(p:T.Group,o:DesignerOutfit,long:boolean,seated=false){
 const z=.346
 piping(p,ivory,.023,[[-.17,.85,.24],[-.06,.73,z],[.15,.65,z]])
 piping(p,o.trim,.021,[[.12,.85,.25],[.06,.77,z],[.15,.65,z]])
 for(const side of [-1,1]){
  const loop=carve('roseHeart',p,o.trim,.13+side*.062,.665,z+.02,.067,.088,.037)
  loop.rotation.z=-side*1.38
  piping(p,o.trim,.032,[[.13,.652,z+.037],[.13+side*.047,.592,seated&&long?.395:z+.018],[.13+side*.078,long?.42:.50,seated&&long?.52:z+.012]])
 }
 button(p,o.trim,.13,.663,z+.049,.037)
}
function petals(p:T.Group){
 const pin=group(p,.19,.742,.322)
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,petal=carve('roseHeart',pin,0xffe96b,.057*Math.sin(a),.057*Math.cos(a),.018,.066,.082,.022)
  petal.rotation.z=-a
 }
 button(pin,0xd944ac,0,0,.043,.036)
}
function embroidery(p:T.Group,rows:Rows,seated:boolean){
 const base=seated?.28:.19,depth=.91
 const on=(a:number,y:number,lift=.009)=>{const r=folded(clothRadius(rows,y),y,a)+lift;return [r*Math.sin(a),y,r*depth*Math.cos(a)-.014] as [number,number,number]}
 const pts=Array.from({length:65},(_,i)=>{const a=i/64*Math.PI*2;return on(a,base+.026*Math.sin(8*a))})
 piping(p,0xd932eb,.012,pts)
 for(let j=0;j<16;j++){const a=j/16*Math.PI*2;button(p,0xd932eb,...on(a,base-.027,.012),.014)}
}
function formal(p:T.Group,o:DesignerOutfit){
 top(p,o,.55,.65)
 tailored(p,'brim',o.lower,0,.375,0,.716,.08,.55)
 const patch=(color:number,points:number[])=>{const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();shape(p,g,color,0,0,0)}
 patch(ivory,[-.13,.87,.29,.13,.87,.29,0,.57,.341])
 piping(p,o.trim,.028,[[-.17,.86,.274],[-.10,.74,.328],[0,.58,.348]])
 piping(p,o.trim,.028,[[.17,.86,.274],[.10,.74,.328],[0,.58,.348]])
 patch(o.accent,[-.035,.815,.337,.035,.815,.337,.023,.775,.35,-.035,.815,.337,.023,.775,.35,-.023,.775,.35])
 patch(o.accent,[-.020,.78,.351,.020,.78,.351,.035,.65,.359,-.020,.78,.351,.035,.65,.359,0,.602,.359,-.020,.78,.351,0,.602,.359,-.035,.65,.359])
 for(const y of [.49,.40])button(p,0x656568,0,y,.33,.026)
}
export function designerCoat(p:T.Group,o:DesignerOutfit,seated=false){
 if(o.designer==='runner'){
  top(p,o,.53,.65);tailored(p,'brim',o.color,0,.855,0,.48,.07,.46)
  tailored(p,'brim',o.color,0,.395,0,.79,.055,.60)
  // Waist band only; the actual legs carry the shorts separately.
  tailored(p,'brim',o.lower,0,.366,0,.70,.069,.53)
 }else if(o.designer==='peach'||o.designer==='sky'){
  top(p,o,.49,.675);ribbon(p,o,o.designer==='peach',seated)
  if(o.designer==='peach')skirt(p,o.lower,seated?peachLap:peachRows)
  else tailored(p,'brim',o.lower,0,.429,0,.77,.09,.59)
 }else if(o.designer==='flower'){
  const rows=seated?flowerLap:flowerRows;skirt(p,o.color,rows)
  tailored(p,'brim',o.color,0,.824,0,.69,.075,.58);petals(p);embroidery(p,rows,seated)
 }else formal(p,o)
}
