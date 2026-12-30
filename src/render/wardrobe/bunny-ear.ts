import * as T from 'three'
import {group} from '../pets/toys.ts'

// A bent ear with a quilted inset. Sew the strawberry, calyx and seeds
// into the same indexed draw as the right ear, so they move together.
const plush=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
function makeEar(clip:boolean){
 const points:number[]=[],colors:number[]=[],indices:number[]=[]
 function panel(color:number,x:number,y:number,z:number,w:number,h:number,d:number,
                bend=0,taper=0,angle=0){
  const c=new T.Color(color),ca=Math.cos(angle),sa=Math.sin(angle)
  const n=h>.1?18:10,rows=h>.1?16:8,first=points.length/3
  for(let j=0;j<=rows;j++){
   const t=-Math.cos(Math.PI*(j+.1)/(rows+.2))
   const radius=Math.sqrt(1-t*t)*(1+t*taper)
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,u=w*radius*Math.sin(a),v=h*t
    const nap=.92+.08*t
    points.push(x+u*ca-v*sa,y+v*ca+u*sa,z+d*radius*Math.cos(a)+bend*t*t)
    colors.push(c.r*nap,c.g*nap,c.b*nap)
    if(j===0)continue
    const l=first+(j-1)*n+i,r=first+(j-1)*n+(i+1)%n
    indices.push(l,r,l+n,r,r+n,l+n)
   }
  }
  const last=first+rows*n
  for(let i=1;i<n-1;i++)indices.push(first,first+i+1,first+i,last,last+i,last+i+1)
 }
 panel(0xff91aa,0,.214,0,.122,.294,.085,.058,.18)
 panel(0xfff5e3,0,.257,.063,.077,.196,.045,.013,.14)
 if(clip){
  panel(0xe63451,.066,.188,.12,.097,.098,.063,0,.32,-.18)
  for(const s of [-1,1]){
   panel(0x529866,.054+s*.045,.272,.135,.058,.028,.026,0,0,-s*.29)
   panel(0xffe5a3,.068+s*.037,.202,.179,.01,.014,.007)
  }
  panel(0x79b762,.06,.283,.155,.023,.046,.019,0,0,-.31)
  panel(0xffe5a3,.07,.152,.176,.01,.014,.008)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}
let plain:T.BufferGeometry|undefined,berry:T.BufferGeometry|undefined
export function bunnyEar(head:T.Group,side:number){
 const ear=group(head,side*.185,.404,.045)
 ear.name='bunny-ear'
 ear.rotation.z=side<0?.26:-.49
 const flap=new T.Mesh(side<0?(plain??=makeEar(false)):(berry??=makeEar(true)),plush)
 flap.castShadow=flap.receiveShadow=true
 ear.add(flap)
 return ear
}
