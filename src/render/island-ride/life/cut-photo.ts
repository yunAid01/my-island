import * as T from 'three'
import type {HairStyle} from '../../../world/wardrobe/hair.ts'
import {hairPart} from '../../residents/visual/neighbor-model.ts'
import {livePhoto} from '../../icons/prop-photo.ts'

const skin=new T.MeshStandardMaterial({color:0xf6d3ae,roughness:.8}),ink=new T.MeshStandardMaterial({color:0x2b2430,roughness:.6}),ball=new T.SphereGeometry(1,24,16)
/** A cut on a plain fitting head, photographed once for each colour. */
export const cutPhoto=(style:HairStyle,color:number)=>livePhoto('cut-'+style+'-'+color.toString(16),()=>{
 const head=new T.Group(),put=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{const o=new T.Mesh(ball,m);o.position.set(x,y,z);o.scale.set(w,h,d);head.add(o)}
 put(skin,0,-.04,.02,.65,.55,.47);for(const s of [-1,1])put(ink,s*.24,-.06,.455,.055,.08,.03)
 hairPart(head,{hair:style==='own'?'short':style,hairColor:color,prop:'',top:0xe96d68})
 return head
})
