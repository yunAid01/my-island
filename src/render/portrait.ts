import * as T from 'three'
import {patterns} from './patterns.ts'

type Pattern=keyof typeof patterns
const library=new Map<Pattern,T.BufferGeometry>()
const fabrics=new Map<number,T.MeshStandardMaterial>()

export function shell(name:Pattern){
 const cached=library.get(name)
 if(cached)return cached
 const [n,encoded]=patterns[name]
 const data=new DataView(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
 const points:number[]=[],uv:number[]=[],indices:number[]=[]
 const count=data.byteLength/6,top=count-n
 for(let i=0;i<count;i++){
  const x=data.getInt16(6*i,true)*.0001,y=data.getInt16(6*i+2,true)*.0001,z=data.getInt16(6*i+4,true)*.0001
  points.push(x,y,z)
  uv.push(z<-.1?(x>0?1:0):.5+x/1.6,z<-.1?0:.5+y/1.6)
  const next=i%n===n-1?i+1-n:i+1
  if(i<top)indices.push(i,next,i+n,next,next+n,i+n)
  if(i>0&&i<n-1)indices.push(0,i+1,i,top,top+i,top+i+1)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(indices)
 mesh.computeVertexNormals()
 library.set(name,mesh)
 return mesh
}

export function tailored(parent:T.Object3D,name:Pattern,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 if(!fabrics.has(color)){
  const mat=new T.MeshStandardMaterial({color,roughness:.84})
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 weave;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nweave=position;')
   shader.fragmentShader='varying vec3 weave;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float visibility=1.-smoothstep(.006,.027,length(fwidth(weave)));
    float knit=sin(weave.x*144.+2.*cos(weave.y*98.))*cos(weave.y*98.);
    diffuseColor.rgb*=.98+.055*knit*visibility;
   `)
  }
  fabrics.set(color,mat)
 }
 const m=new T.Mesh(shell(name),fabrics.get(color)!)
 m.name=name
 m.castShadow=m.receiveShadow=true
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 return m
}
