import * as T from 'three'

// One unbroken tube: out of the rump, up, then over into a plump round tip.
export function tailShape(base:number,tip:number){
 const curve=new T.CatmullRomCurve3([[0,0,0],[.03,.06,-.22],[.07,.3,-.36],[.12,.56,-.38],[.2,.74,-.46],[.3,.76,-.6]].map(([x,y,z])=>new T.Vector3(x,y,z)))
 const steps=26,sides=12,g=new T.TubeGeometry(curve,steps,1,sides),pos=g.getAttribute('position'),centre=new T.Vector3(),v=new T.Vector3()
 const colors=new Float32Array(pos.count*3),a=new T.Color(base),b=new T.Color(tip)
 for(let i=0;i<=steps;i++){
  const u=i/steps
  // Slim at the root, widest near the tip, closed by a half circle.
  const r=(.075+.05*u)*Math.sqrt(Math.max(0,1-Math.max(0,(u-.86)/.14)**2))
  curve.getPointAt(u,centre)
  for(let j=0;j<=sides;j++){
   const k=i*(sides+1)+j,c=u>.72?b:a
   v.fromBufferAttribute(pos,k).sub(centre).multiplyScalar(r).add(centre)
   pos.setXYZ(k,v.x,v.y,v.z)
   colors.set([c.r,c.g,c.b],k*3)
  }
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
