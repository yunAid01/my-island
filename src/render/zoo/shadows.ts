import * as T from 'three'

const m=new T.Matrix4(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3()
/** One soft oval under every animal, lying along the slope it stands on, fainter where the sun throws a real shadow too. One draw for all. */
export function shadows(count:number,cast:boolean){
 const g=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
 const material=new T.ShaderMaterial({uniforms:{full:{value:1}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
  vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float full;varying vec2 v;void main(){float d=length(v);gl_FragColor=vec4(.16,.12,.05,.66*full*smoothstep(1.,.3,d));}'})
 const mesh=new T.InstancedMesh(g,material,count),tilt=new Float32Array(count*3),wait=new Float32Array(count);mesh.name='zoo-shadows';mesh.frustumCulled=false
 mesh.onBeforeRender=r=>{material.uniforms.full!.value=cast&&r.shadowMap.enabled?.4:1}
 for(let i=0;i<count;i++)mesh.setMatrixAt(i,m.makeScale(0,0,0))
 let turn=0,changed=true
 return {mesh,
  lay(i:number,at:{x:number,y:number,z:number,yaw:number},[w,l]:readonly [number,number],size:number,ground:(x:number,z:number)=>number,moving:boolean){
   if(wait[i]&&!moving)return
   // The ground is only asked now and then; between, the last slope will do.
   if(!wait[i]||(turn+i)%12===0){const h=ground(at.x,at.z);tilt[i*3]=h;tilt[i*3+1]=ground(at.x+.6,at.z)-h;tilt[i*3+2]=ground(at.x,at.z+.6)-h}
   wait[i]=1;changed=true
   const s=Math.sin(at.yaw),c=Math.cos(at.yaw),gx=tilt[i*3+1]!/.6,gz=tilt[i*3+2]!/.6,W=w*size*1.6,L=l*size*1.25
   x.set(c,c*gx-s*gz,-s).multiplyScalar(W);z.set(s,s*gx+c*gz,c).multiplyScalar(L);y.set(0,1,0)
   mesh.setMatrixAt(i,m.makeBasis(x,y,z).setPosition(at.x,at.y+.035,at.z))
  },
  done(){turn++;if(changed){mesh.instanceMatrix.needsUpdate=true;changed=false}}
 }
}
