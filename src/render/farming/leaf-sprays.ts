import * as T from 'three'

// The source Blender palette separates spur, petiole, glint and fruit.
// Tag all four for picking, so no stalk or floating leaf survives a harvest.
const picked=new Set([0xf42c2a,0xff3f24,0xff4a24,0xe92d27,0x59382a,0xb2da41,0xffdca5])
const timber=new Set([0x8a4c43,0x77413b,0x67352f,0xbf7652,0x7b3f39])
export function plantPart(cherry:boolean,paint:number){
 if(cherry)return timber.has(paint)?0:paint===0xfff2df||paint===0xffb52a?2:1
 if(picked.has(paint))return 3
 const red=paint>>16,green=(paint>>8)&255
 return green>red?1:0
}

// Folded blades rise from the real crown surface, including its back.
// One indexed mesh. Smooth normals across the crease but keep the Blender normals.
export function leafSprays(g:T.BufferGeometry,cherry=false){
 const {position:p,normal:n,color:c,plantPart:part}=g.attributes
 const xyz:number[]=[],rgb:number[]=[],indices=Array.from(g.index!.array),parts=Array.from(part!.array)
 const dirs:number[]=[]
 for(let i=0;i<p!.count;i++){
  xyz.push(p!.getX(i),p!.getY(i),p!.getZ(i))
  rgb.push(c!.getX(i),c!.getY(i),c!.getZ(i))
  dirs.push(n!.getX(i),n!.getY(i),n!.getZ(i))
 }
 const base=new T.Vector3(),normal=new T.Vector3(),axis=new T.Vector3(),side=new T.Vector3()
 const pos=new T.Vector3(),tint=new T.Color()
 const sites:number[]=[]
 for(let i=0;i<p!.count;i++){
  if(parts[i]!==1)continue
  normal.fromBufferAttribute(n!,i)
  base.fromBufferAttribute(p!,i)
  if(normal.y<-.45||normal.x*base.x+normal.z*base.z<-.06)continue
  sites.push(i)
 }
 const pairs=Math.min(213,sites.length)
 const sun=new T.Color(cherry?0xffc4d9:0xc4dd59)
 for(let j=0;j<pairs;j++){
  const i=sites[Math.floor(j*sites.length/pairs)]!
  normal.fromBufferAttribute(n!,i).normalize()
  base.fromBufferAttribute(p!,i).addScaledVector(normal,-.035)
  const turn=j*2.4
  for(const s of [-1,1]){
   const a=turn+s*.74,length=(cherry?.245:.315)*(.94+.24*Math.cos(4*j+s))
   axis.set(Math.cos(a),-.71,Math.sin(a))
   axis.addScaledVector(normal,-axis.dot(normal)).normalize()
   side.crossVectors(normal,axis)
   tint.fromBufferAttribute(c!,i).multiplyScalar(1.08+.23*Math.sin(j*1.6+s))
   tint.lerp(sun,cherry?.19:.13)
   function point(u:number,v:number,h:number,f:number){
    pos.copy(base).addScaledVector(axis,length*u).addScaledVector(side,length*v).addScaledVector(normal,length*h)
    xyz.push(pos.x,pos.y,pos.z)
    rgb.push(tint.r*f,tint.g*f,tint.b*f)
    parts.push(2)
    pos.copy(normal).addScaledVector(side,v*1.62).addScaledVector(axis,.7*u-.3).normalize()
    dirs.push(pos.x,pos.y,pos.z)
   }
   const k=parts.length
   point(0,0,0,.52);point(.46,-.328,.32,.91);point(1,0,.31,1.07)
   point(.51,.29,.33,.8);point(.46,0,.49,1.14)
   for(let m=0;m<4;m++)indices.push(k+m,k+(m+1)%4,k+4)
  }
 }
 const byte=(v:number)=>Math.round(T.MathUtils.clamp(v*255,0,255))
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Int8BufferAttribute(dirs.map(v=>Math.round(v*127)),3,true))
 g.setAttribute('color',new T.Uint8BufferAttribute(rgb.map(byte),3,true))
 g.setAttribute('plantPart',new T.Uint8BufferAttribute(parts,1))
 g.setIndex(indices)
 return g
}
