import * as T from 'three'
import { byteView,decodeBase64 } from '../atelier/binary-mesh.ts'
import { fishForms } from '../fishing/fish-forms.ts'
import { shark,type Livery,type Kind } from '../fishing/catalog/fish-livery.ts'
const rings=16
const samples=new Map<Kind,Float32Array>()
function stations(kind:Kind){
 const cached=samples.get(kind)
 if(cached)return cached
 const data=byteView(decodeBase64(fishForms[kind])),source=new Float32Array(data.byteLength/2)
 for(let i=0;i<source.length;i++)source[i]=data.getInt16(i*2,true)/10000
 samples.set(kind,source)
 return source
}

// Insert one curved transition between Blender stations. Even rows remain
// the artist's landmarks for the line, eye sockets, operculum and fin roots.
function bodyForm(p:Livery){
 const data=stations(p.kind),width=rings*3,n=data.length/width-1
 const points:number[]=[],uv:number[]=[],triangles:number[]=[]
 const hump=/혹돔|왕연어|망둑/.test(p.name)
 const bill=/가아|돛새치/.test(p.name)
 const wing=p.kind==='ray'||p.kind==='flat'
 const read=(row:number,index:number)=>data[Math.max(0,Math.min(n,row))*width+index]!
 function sample(row:number,i:number){
  const j=Math.floor(row/2)
  if(row%2===0)return read(j,i)
  return (9*(read(j,i)+read(j+1,i))-read(j-1,i)-read(j+2,i))/16
 }
 for(let row=0;row<=2*n;row++)for(let k=0;k<rings;k++){
  const x=sample(row,k*3),y=sample(row,k*3+1),z=sample(row,k*3+2)
  const d=Math.cos(k*Math.PI/8),fore=Math.exp(-((row-3)**2)/5)
  const crown=hump&&d>0?.073*fore*d*d:0
  const back=wing?0:.023*(p.variation-.5)*fore
  const nose=bill?(p.form==='sailfish'?.175:.104)*Math.max(0,1-row/2):0
  const hammer=shark(p.name)&&/\ub9dd\uce58|\uadc0\uc0c1\uc5b4/.test(p.name)
  const cheek=p.form==='whiskered'?1+.23*fore:1
  const head=hammer?1+1.75*Math.exp(-((row-1)**2)/2.2):shark(p.name)&&p.name.includes('\uace0\ub798')?1+.65*fore:1
  points.push(x*p.length-nose,y*p.depth+crown+back,z*(.92+.16*p.variation)*head*cheek)
  uv.push(row/(2*n),.5+.5*d)
  const a=row*rings+k,b=row*rings+(k+1)%rings
  if(row<2*n)triangles.push(a,b,a+rings,b,b+rings,a+rings)
 }
 const end=2*n*rings
 for(let k=1;k<rings-1;k++)triangles.push(0,k+1,k,end,end+k,end+k+1)
 const skin=new T.BufferGeometry()
 skin.setAttribute('position',new T.Float32BufferAttribute(points,3))
 skin.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 skin.setIndex(triangles)
 skin.computeVertexNormals()
 skin.boundingSphere=new T.Sphere(new T.Vector3(),1.1)
 return skin
}

export {rings,bodyForm}
