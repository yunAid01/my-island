import {viewRatio} from '../draw/view-size.ts'
import * as T from 'three'
import {atmosphere} from '../atlas/route-weather.ts'

export const nightVertex=`
 varying vec3 dir;
 uniform float ratio;
 void main(){
  dir=vec3(position.x*ratio,position.y,0.);
  gl_Position=vec4(position.xy,.99999,1.);
 }`
export function galaxy(scene:T.Scene){
 const time={value:0},ratio={value:1}
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{time,ratio},depthWrite:false,vertexShader:nightVertex,fragmentShader:atmosphere('moon')
 }))
 sky.renderOrder=-4
 sky.frustumCulled=false
 sky.visible=false
 scene.add(sky)
 return (visible:boolean,t:number)=>{
  sky.visible=visible
  time.value=t
  ratio.value=viewRatio()
 }
}
