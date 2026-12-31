import * as T from 'three'
type Bit={x:number,y:number,z:number,vx:number,vy:number,vz:number,r:number,born:number,life:number,floor:number,color:number,fall:number}
const most=72,one=new T.Object3D(),dye=new T.Color()
/** Dust, splashes and little stars of a fight, and whatever is spat through the air. One draw, and none while it is quiet. */
export function debris(scene:T.Object3D){
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({emissive:0xffffff,emissiveIntensity:.12}),most),bits:Bit[]=[],blobs=new Map<object,{x:number,y:number,z:number,r:number,color:number,seen:number}>()
 mesh.name='fight-debris';mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.setColorAt(0,dye.setHex(0xffffff));scene.add(mesh)
 const add=(b:Bit)=>{if(bits.length>=most-8)bits.shift();bits.push(b)}
 return {scene,
  /** Something soft bursting open at a spot. */
  splash(x:number,y:number,z:number,color:number,n=12,force=1,now=0){
   for(let i=0;i<n;i++){const a=i*2.4,f=(.9+.5*(i%3))*force;add({x,y:y+.1,z,vx:sin(a)*f*1.6,vz:cos(a)*f*1.6,vy:(2.2+.8*(i%4))*Math.sqrt(force),r:.07+.03*(i%3),born:now,life:.55+.06*(i%4),floor:y,color:i%4===3?0xffffff:color,fall:9})}
  },
  /** A ring of dust that runs out over the ground. */
  dust(x:number,y:number,z:number,wide:number,now:number,color=0xe9dcc3){
   const n=Math.min(22,Math.round(8+wide*5));for(let i=0;i<n;i++){const a=i*Math.PI*2/n,v=wide*2.3;add({x:x+sin(a)*wide*.3,y:y+.08,z:z+cos(a)*wide*.3,vx:sin(a)*v,vz:cos(a)*v,vy:.7+.3*(i%2),r:.13+.05*(i%3),born:now,life:.5+.07*(i%3),floor:y-.1,color,fall:.6})}
  },
  /** Where a thrown thing is on this frame; it goes when nobody says so any more. */
  blob(key:object,x:number,y:number,z:number,r:number,color:number,now:number){blobs.set(key,{x,y,z,r,color,seen:now})},
  tick(now:number){
   let n=0;const put=(x:number,y:number,z:number,r:number,c:number,turn:number)=>{if(n>=most)return;one.position.set(x,y,z);one.scale.setScalar(r);one.rotation.set(turn,turn*.7,0);one.updateMatrix();mesh.setMatrixAt(n,one.matrix);mesh.setColorAt(n++,dye.setHex(c))}
   for(const [k,b] of blobs){if(now-b.seen>.08){blobs.delete(k);continue}put(b.x,b.y,b.z,b.r,b.color,now*9)}
   for(let i=bits.length-1;i>=0;i--){
    const b=bits[i]!,t=now-b.born;if(t>=b.life||t<0){bits.splice(i,1);continue}
    const drag=(1-Math.exp(-3*t))/3,u=t/b.life;put(b.x+b.vx*drag,Math.max(b.floor+b.r*.5,b.y+b.vy*t-b.fall*t*t*.5),b.z+b.vz*drag,b.r*(1+.7*u)*(1-u*u),b.color,t*8+i)
   }
   mesh.count=n;mesh.visible=n>0;if(n){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true}
  }
 }
}
const {sin,cos}=Math
