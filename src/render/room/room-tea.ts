import * as T from 'three'
import { group,box,oval,batch,shape } from '../pets/toys.ts'
const wood=0x9a5331,cream=0xffefc8,honey=0xd4834f,teal=0x348475,red=0xc94d46,brass=0xefad3a
const cylinder=new T.CylinderGeometry(1,1,1,32)
const handle=new T.TorusGeometry(.088,.022,6,12)

function bookcase(p:T.Group){
 p.name='bookcase'
 box(p,wood,0,.82,-.31,2.2,1.61,.11)
 for(const x of [-1.04,1.04])box(p,wood,x,.82,0,.12,1.64,.72)
 for(const y of [.08,.837,1.6])box(p,honey,0,y,0,2.29,.134,.841)
 for(const row of [0,1])for(let i=0;i<8;i++){
  const h=.45+.114*Math.cos(i*3.53+row*2.1)
  const x=-.847+.226*i,y=.147+.757*row
  const book=group(p,x,y,0)
  if(i===7)book.rotation.z=-.38
  box(book,[teal,red,brass,0x597eb8][(i+row)%4]!,0,h*.5,.04,.202,h,.513)
  box(book,cream,0,h*.73,.301,.15,.046,.012)
 }
 batch(p)
}

export function teaCup(p:T.Object3D,color=0xffbc47){
 const cup=group(p)
 shape(cup,cylinder,color,0,.151,0,.128,.233,.128)
 shape(cup,cylinder,cream,0,.229,0,.13,.026,.13)
 shape(cup,cylinder,wood,0,.266,0,.109,.009,.109)
 shape(cup,handle,color,.13,.152,0)
 return cup
}

function teaTable(p:T.Group){
 p.name='tea-table'
 shape(p,cylinder,wood,0,.068,0,.45,.126,.45)
 shape(p,cylinder,honey,0,.36,0,.147,.55,.147)
 shape(p,cylinder,wood,0,.672,0,.725,.145,.725)
 shape(p,cylinder,cream,0,.747,0,.674,.014,.674)
 for(const s of [-1,1]){
  const cushion=group(p,s*.8,0,s*.64)
  cushion.rotation.y=.55
  box(cushion,teal,0,.118,0,.654,.236,.658)
  box(cushion,cream,0,.16,0,.664,.041,.67)
  oval(cushion,brass,0,.233,0,.055,.021,.055)
  shape(p,cylinder,cream,s*.308,.768,s*.201,.212,.039,.212)
 }
 teaCup(p,red).position.set(-.308,.75,-.201)
 for(let i=0;i<3;i++)shape(p,cylinder,honey,.019*i,.789+.064*i,-.32,.127,.061,.127)
 batch(p)
 const cup=teaCup(p)
 cup.position.set(.308,.75,.201)
 return cup
}

export {wood,cream,honey,teal,red,brass,cylinder,bookcase,teaTable}
