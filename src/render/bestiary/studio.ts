import * as T from 'three'

// This context only owns the plinth and its shadow. Field rigs share the world's meshes.
export function studio(canvas:HTMLCanvasElement){
 const gallery=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.02,50)
 const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const lights=new T.HemisphereLight(0xe8f6ff,0xffdec0,1.75),sun=new T.DirectionalLight(0xffecd6,2.01),rim=new T.DirectionalLight(0xf5fcff,1.56)
 sun.position.set(-4,6,4);rim.position.set(3,3,-5)
 gallery.add(lights,sun,rim)
 const pedestal=new T.Group()
 function disk(r:number,y:number,h:number,c:number,bot=r){
  const m=new T.Mesh(new T.CylinderGeometry(r,bot,h,64),new T.MeshStandardMaterial({color:c,roughness:.84}))
  m.position.y=y;pedestal.add(m);return m
 }
 const top=disk(1.54,-.065,.13,0xc1afa4,1.59),inlay=disk(1.59,-.15,.05,0xf6d899)
 const side=disk(1.58,-.212,.098,0x705462,1.509)
 const spot=document.createElement('canvas')
 spot.width=spot.height=128
 const g=spot.getContext('2d')!,fade=g.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'rgba(27,13,20,.51)');fade.addColorStop(1,'rgba(36,23,20,0)');g.fillStyle=fade;g.fillRect(0,0,128,128)
 const shade=new T.Mesh(new T.PlaneGeometry(2.22,1.89),new T.MeshBasicMaterial({map:new T.CanvasTexture(spot),transparent:true,depthWrite:false}))
 shade.rotation.x=-Math.PI*.5;shade.position.y=.008
 pedestal.add(shade)
 function view(center:T.Vector3,w:number,h:number,angle:number,pitch:number){
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
  camera.position.set(9*Math.sin(angle),9*Math.tan(pitch),9*Math.cos(angle)).add(center)
  camera.lookAt(center);camera.updateProjectionMatrix()
  gl.render(gallery,camera)
 }
 function dispose(){
  for(const part of [top,side,inlay,shade]){
   part.geometry.dispose()
   part.material.dispose()
  }
  shade.material.map?.dispose()
  gallery.clear()
  gl.dispose()
  gl.forceContextLoss()
 }
 return {gl,gallery,view,pedestal,top,side,inlay,shade,dispose}
}
