import * as T from 'three'

// A pool of lamp light on the cloth that slides to whoever is on turn.
export function turnLight(scene:T.Scene){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d')!,g=x.createRadialGradient(64,64,4,64,64,63)
 g.addColorStop(0,'#fff0a8');g.addColorStop(.45,'#ffe48ab8');g.addColorStop(1,'#ffdf7e00');x.fillStyle=g;x.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}))
 mesh.position.y=.0212;mesh.renderOrder=1;mesh.visible=false;scene.add(mesh)
 const to={x:0,z:0,w:1,a:0}
 return {
  // No target means that nobody is on turn any more.
  aim(at?:{x:number,z:number},half=2.3){
   if(!at){to.a=0;return}
   const mine=at.z>0;Object.assign(to,{x:Math.max(-half*.9,Math.min(half*.9,at.x)),z:mine?1.02:Math.max(-1.24,at.z),w:mine?half*1.9:half>2?1.75:1.05,a:1})
   if(!mesh.visible){mesh.position.x=to.x;mesh.position.z=to.z}
  },
  // True while the light is still on its way.
  step(dt:number,now:number,calm:boolean){
   const k=calm?1:Math.min(1,dt*5),m=mesh.material,wave=calm?1:.86+.14*Math.sin(now*3)
   const dx=to.x-mesh.position.x,dz=to.z-mesh.position.z
   mesh.position.x+=dx*k;mesh.position.z+=dz*k;mesh.scale.x+=(to.w-mesh.scale.x)*k;mesh.scale.z+=(to.w*(to.z>0?.34:.62)-mesh.scale.z)*k
   mesh.userData.a=(mesh.userData.a??0)+(to.a-(mesh.userData.a??0))*k;m.opacity=mesh.userData.a*wave*.72;mesh.visible=mesh.userData.a>.02
   return Math.abs(dx)+Math.abs(dz)>.01
  }
 }
}
