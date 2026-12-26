import * as T from 'three'

// Sun through the open side, a cool window light and the bounce between walls.
export function roomLights(room:T.Scene){
 const sun=new T.DirectionalLight(0xffe1b8,2.3)
 sun.position.set(-7,13,6)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.021
 sun.shadow.bias=-.00032
 Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:.5,far:36})
 sun.shadow.camera.updateProjectionMatrix()
 const windowLight=new T.DirectionalLight(0xbadfff,.79)
 windowLight.position.set(3,4,-7)
 const ambient=new T.HemisphereLight(0xfff7ec,0xffc295,1.27)
 room.add(sun,windowLight,ambient)
 const daySky=new T.Color(0xfff7ec),nightSky=new T.Color(0xf0dccb)
 return (dark:boolean,dt:number)=>{
  sun.intensity=T.MathUtils.damp(sun.intensity,dark?.42:2.3,5,dt)
  windowLight.intensity=dark?.55:.79
  ambient.intensity=dark?.86:1.27
  ambient.color.copy(dark?nightSky:daySky)
  room.backgroundIntensity=dark?.5:1
 }
}
