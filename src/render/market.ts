import * as T from 'three'
import {span,rise} from '../world/harbor.ts'
import {batch,box,group,oval} from './toys.ts'
export const shop={x:10,z:10}
export function market(home:T.Scene){
 const root=group(home,shop.x/span,0,(shop.z-2.6)/span)
 root.scale.set(1/span,1/rise,1/span)
 const wood=0x985334,milk=0xffefca,green=0x23897b
 for(const i of [-1,1]){
  box(root,wood,2*i,1.5,0,.17,3,.2)
  box(root,green,2*i,.74,0,.3,1.48,1.54)
 }
 box(root,wood,0,.62,0,4.1,1.24,1.57)
 box(root,milk,0,1.26,0,4.52,.14,1.88)
 for(let i=-4;i<=4;i++){
  const color=i%2?milk:green
  box(root,color,i*.52,3,0,.53,.18,3).rotation.x=.21
  box(root,color,i*.52,2.58,1.44,.52,.31,.13)
  oval(root,color,i*.52,2.44,1.44,.258,.17,.074)
  box(root,0xc57b46,i*.45,.59,.81,.42,1.05,.07)
 }
 for(let i=0;i<3;i++){
  box(root,wood,(i-1)*1.24,1.44,.2,1.1,.25,.89)
  for(let j=0;j<6;j++)oval(root,[0xf29b28,0xe95334,0x87bb42][i]!,1.24*(i-1)+(j%3-1)*.31,1.63,j<3?.36:.05,.16)
 }
 batch(root)
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const c=canvas.getContext('2d')!
 c.fillStyle='#fff2cd';c.roundRect(0,0,512,128,44);c.fill()
 c.fillStyle='#196855';c.font='bold 72px sans-serif';c.textAlign='center';c.fillText('꾸익 상점',256,90)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(2.56,.64),new T.MeshBasicMaterial({map,transparent:true}))
 sign.position.set(0,3,1.57);root.add(sign)
}