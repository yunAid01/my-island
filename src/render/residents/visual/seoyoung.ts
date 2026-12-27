import * as T from 'three'
import {clothFinish,sculpture,skin} from './resident-sculpture.ts'

const gold=new T.MeshStandardMaterial({vertexColors:true,metalness:.23,roughness:.42,side:T.DoubleSide})
let diadem:T.Mesh|undefined
export function seoyoungCrown(parent:T.Group){
 if(!diadem){
  diadem=makeCrown(new T.Group())
  diadem.removeFromParent()
 }
 const copy=diadem.clone()
 parent.add(copy)
 return copy
}
function makeCrown(parent:T.Group){
 const f=sculpture(gold)
 // Roll a double rim around a shallow diadem. The top row forms the points.
 f.rings(0xae6328,[[.555,.206,.145,0,.16],[.591,.224,.161,0,.16]],28,.96)
 f.rings(0xffc348,[[.572,.226,.164,0,.16],[.627,.236,.169,0,.16],[.642,.24,.172,0,.16]],28)
 f.rings(0xffe28b,[[.577,.231,.166,0,.16],[.59,.232,.167,0,.16]],28)
 const crown=f.mesh(parent,'seoyoung-crown')
 const g=crown.geometry,p=g.getAttribute('position')
 for(let i=0;i<28;i++){
  const base=112+i
  const rise=i%4===0?(i===0?.185:.116):i%2===0?0:.027
  p.setXYZ(base,p.getX(base)*(1+rise),p.getY(base)+rise,p.getZ(base)+rise*.04)
 }
 // Leave the rim open so it frames the hair underneath.
 const index=g.index!,triangles=[]
 for(let j=0;j<index.count;j+=3){
  const a=index.getX(j),b=index.getX(j+1),c=index.getX(j+2)
  if(Math.min(a,b,c)<112)triangles.push(a,b,c)
 }
 g.setIndex(triangles);g.computeVertexNormals()
 const detail=sculpture(gold)
 for(let i=0;i<7;i++){
  const a=i*2*Math.PI/7
  detail.bead(0xffda70,.267*Math.sin(a),i===0?.828:.758,.164+.172*Math.cos(a),.023,.024,.022)
 }
 detail.bead(0xb26e2b,0,.648,.329,.056,.072,.021)
 detail.bead(0xe3526a,0,.65,.345,.04,.055,.021)
 detail.bead(0xfff4d7,-.01,.669,.364,.011,.014,.005)
 detail.mesh(crown,'crown-jewel')
 return crown
}

export function seoyoungDress(body:T.Group,green:number){
 const s=sculpture(clothFinish),check=0xfdfdfd,cream=0xfff5dc
 s.rings(skin,[[.74,.12,.123],[.99,.123,.114]])
 s.rings(check,[[.318,.304,.245],[.35,.314,.252],[.415,.298,.237],[.55,.248,.2],
  [.602,.226,.185],[.709,.235,.183],[.793,.248,.191],[.852,.204,.157],[.903,.12,.112]],32,.84)
 s.rings(0x226345,[[.532,.262,.211],[.58,.245,.198]],24,.84)
 s.rings(green,[[.541,.26,.212],[.575,.249,.201]],24,.84)
 s.rings(cream,[[.318,.308,.25],[.34,.321,.259]],32,.84)
 s.rings(0x297750,[[.34,.321,.26],[.353,.32,.257]],32,.84)
 for(const side of [-1,1])s.rings(cream,[[.734,.031,.017,.044*side,.19],[.765,.073,.03,.084*side,.174],
  [.805,.096,.038,.093*side,.161],[.864,.05,.028,.063*side,.11]],16,.86)
 for(const y of [.71,.65,.553])s.bead(0xf0bd62,0,y,y<.6?.211:.19,.017,.017,.011)
 const mesh=s.mesh(body,'neighbor-outfit')
 mesh.scale.set(1.42,1,1.36)
 const {position:p,color,uv1}=mesh.geometry.attributes
 const sample=new T.Color()
 for(let i=0;i<p!.count;i++)if(sample.fromBufferAttribute(color!,i).getHex()===check){
  uv1!.setXY(i,.752+p!.getX(i)*.74,.046+(p!.getY(i)-.318)*1.53)
 }
 return mesh
}
