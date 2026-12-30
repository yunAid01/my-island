import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import {byteView,decodeMeshColumns} from './binary-mesh.ts'
import {enamelGroups} from './atelier-data.ts'
import {holidayGroups} from '../plants/festive-data.ts'
import {meadowGroups} from '../land/meadow-data.ts'
import {solsticeGroups} from '../plaza/plaza-data.ts'
import {parkPropsGroups} from '../park/park-props-data.ts'

const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+-;<=>?@^_`{|}~'
export function decodeBase85(text:string){
 const bytes=new Uint8Array(Math.floor(text.length*4/5))
 let at=0
 for(let i=0;i<text.length;i+=5){
  let word=0
  for(let k=0;k<5;k++)word=word*85+(i+k<text.length?alphabet.indexOf(text[i+k]!):84)
  for(let k=3;k>=0&&at<bytes.length;k--)bytes[at++]=word>>>8*k&255
 }
 return bytes
}

// Only the most recently used group (up to ~256 KB) remains cached.
// Individual meshes are still reconstructed and converted on first use.
export function createGroupDecoder(groups:readonly string[]){
 let cached=-1,data:Uint8Array|undefined
 return ([group,index]:readonly [number,number])=>{
  if(cached!==group||!data){data=unzlibSync(decodeBase85(groups[group]!));cached=group}
  const view=byteView(data)
  const headers:{at:number,end:number,n:number,size:number}[]=[]
  let at=1,totalV=0
  for(let i=0;i<data[0]!;i++){
   const n=view.getUint16(at,true),size=view.getUint32(at+2,true),end=at+7+3*view.getUint8(at+6)
   headers.push({at,end,n,size});at=end;totalV+=n
  }
  const h=headers[index]!,length=h.end-h.at
  const preceding=headers.slice(0,index),beforeV=preceding.reduce((sum,v)=>sum+v.n,0),beforeI=preceding.reduce((sum,v)=>sum+v.size,0)
  const packed=new Uint8Array(length+10*h.n+2*h.size)
  packed.set(data.subarray(h.at,h.end))
  for(let c=0;c<10;c++){
   const start=at+c*totalV+beforeV
   packed.set(data.subarray(start,start+h.n),length+c*h.n)
  }
  const start=at+10*totalV+2*beforeI
  packed.set(data.subarray(start,start+2*h.size),length+10*h.n)
  return decodeMeshColumns(packed)
 }
}
const datasets=[enamelGroups,holidayGroups,meadowGroups,solsticeGroups,parkPropsGroups]
const offsets=datasets.map((_,i)=>datasets.slice(0,i).reduce((total,group)=>total+group.length,0))
const decode=createGroupDecoder(datasets.flat())
export const decodeAtelierGroup=([group,index,dataset=0]:readonly [number,number,number?])=>decode([offsets[dataset]!+group,index])
