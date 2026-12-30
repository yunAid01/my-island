import * as T from 'three'
export function atlasEnvironment(scene:T.Scene,moon:()=>boolean,visible:()=>boolean){
 const skyColor=scene.background
 const waterFog=new T.FogExp2(0x116488,.018)
 const lunarNight=new T.Color(0x100e2d)
 const blue=new T.Color(0x116488)
 function environment(deep:boolean){
  scene.background=deep?blue:moon()?lunarNight:skyColor
  scene.fog=deep&&!visible()?waterFog:null
 }
 return environment
}
