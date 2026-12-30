import * as T from 'three'

// Coordinates are profiles in the hand's XZ plane. A course
// specifies the left margin, the right margin and the height along the haft.
type Course=[left:number,right:number,z:number]
type Point=[x:number,y:number,z:number]
type Band=[z:number,radius:number]
export type Tones=[edge:number,light:number,shade:number,spine:number]

const {cos,sin,PI}=Math
const tau=2*PI
export const brass:Tones=[0xfff4ae,0xffce49,0xdb681b,0xfffaca]
export const pearl:Tones=[0xf8ffff,0xc5ecff,0x7398dc,0xffffff]

// Weld coplanar facets but retain a crisp crease between the faces of each
// polished gem. All pieces of the finished weapon share one metal draw.
export class Forge {
 private verts:number[]=[]
 private normals:number[]=[]
 private colors:number[]=[]
 private indices:number[]=[]
 private samples=new Map<string,number>()
 private facet(c:number,a:Point,b:Point,d:Point,e?:Point){
  const normal=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a))
   .cross(new T.Vector3().subVectors(new T.Vector3(...d),new T.Vector3(...a)))
  if(normal.lengthSq()<1e-18)return
  const n=normal.normalize().toArray().map(x=>Math.round(127*x))
  const color=new T.Color(c)
  const put=(p:Point)=>{
   const key=p.join()+'|'+n.join()+'|'+c
   let index=this.samples.get(key)
   if(index===undefined){
    index=this.verts.length/3
    this.samples.set(key,index)
    this.verts.push(...p)
    this.normals.push(...n)
    this.colors.push(...color.toArray().map(x=>Math.round(255*x)))
   }
   return index
  }
  const i=put(a),k=put(d)
  this.indices.push(i,put(b),k)
  if(e)this.indices.push(i,k,put(e))
 }
 // A double bevel, a narrow ridge and a second bevel on the reverse.
 // Independent margins let a leaf curve away from the central blade.
 blade([rim,lit,dark,core]:Tones,h:number,rows:Course[],side=1){
  const pigments=[rim,lit,core,dark,rim,rim,lit,core,dark,rim]
  const cross=rows.map(([l,r,z],i)=>{
   const x=side===1?l:-r,w=r-l
   const thick=h*Math.min(1,Math.sqrt(w/(h*2)))
   const at=(u:number,y:number):Point=>[x+w*u,thick*y,z]
   return [at(0,0),at(.12,.52),at(.43,1),at(.57,1),at(.88,.52),
    at(1,0),at(.88,-.52),at(.57,-1),at(.43,-1),at(.12,-.52)]
  })
  for(let i=1;i<cross.length;i++){
   const a=cross[i-1]!,b=cross[i]!
   for(let j=0;j<10;j++){
    const k=(j+1)%10
    this.facet(pigments[j]!,a[j]!,b[j]!,b[k]!,a[k]!)
   }
  }
  const head=cross[0]!,tip=cross[cross.length-1]!
  for(let j=2;j<10;j++){
   this.facet(dark,head[0]!,head[j-1]!,head[j]!)
   this.facet(rim,tip[0]!,tip[j]!,tip[j-1]!)
  }
 }
 pair(tones:Tones,h:number,rows:Course[]){
  this.blade(tones,h,rows)
  this.blade(tones,h,rows,-1)
 }
 // Paired enamel settings, offset in depth so the stone is visible even
 // while a character changes from guard to a reverse slash.
 stone(tones:Tones,x:number,z:number,w:number,h:number,base:number,points=6,star=1){
  const [edge,light,dark,cap]=tones
  const count=star<1?points*2:points
  for(const s of [-1,1]){
   const at=(j:number,t:number,y:number):Point=>{
    const a=s*j*tau/count,ratio=j%2?t*star:t
    return [x+w*sin(a)*ratio,y*s,z+h*cos(a)*ratio]
   }
   const depth=Math.min(.06,w*.584)
   const point=at(0,0,base+depth)
   for(let j=0;j<count;j++){
    const a=at(j,1,base),b=at(j+1,1,base)
    const u=at(j,.61,base+.7*depth),v=at(j+1,.61,base+.7*depth)
    this.facet(j%2?dark:light,a,b,v,u)
    this.facet(j===0?edge:cap,u,v,point)
    this.facet(dark,at(j,.79,0),at(j+1,.79,0),b,a)
   }
  }
 }
 band([rim,lit,dark,core]:Tones,rows:Band[],n=10){
  for(let i=1;i<rows.length;i++){
   const pt=([z,r]:Band,k:number):Point=>[cos(k*tau/n)*r,sin(k*tau/n)*r,z]
   const a=rows[i-1]!,b=rows[i]!
   for(let j=0;j<n;j++){
    const col=i===1?dark:i===rows.length-1?rim:j%3?lit:core
    this.facet(col,pt(a,j),pt(a,j+1),pt(b,j+1),pt(b,j))
   }
  }
 }
 // Wind a raised strip of contrasting enamel around the sleeve.
 braid([edge,light,dark]:Tones,from:number,to:number){
  const at=(i:number,t:number,r:number):Point=>{
   const a=4*tau*i/48
   return [r*cos(a),r*sin(a),from+.02+(to-from-.04)*i/48+t]
  }
  for(let i=0;i<48;i++){
   const a=at(i,-.019,.042),b=at(i,0,.049),c=at(i,.019,.042)
   const d=at(i+1,-.019,.042),e=at(i+1,0,.049),f=at(i+1,.019,.042)
   this.facet(dark,a,d,e,b)
   this.facet(i%3?light:edge,b,e,f,c)
  }
 }
 finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.verts,3))
  geo.setAttribute('normal',new T.Int8BufferAttribute(this.normals,3,true))
  geo.setAttribute('color',new T.Uint8BufferAttribute(this.colors,3,true))
  geo.setIndex(this.indices)
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  return geo
 }
}
