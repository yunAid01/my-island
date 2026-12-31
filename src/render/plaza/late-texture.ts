import * as T from 'three'

// A picture that comes in after the start. The texture is there at once and
// fills itself, just as it does while a picture is still being decoded.
export function lateTexture(source:()=>Promise<string>){
 const map=new T.Texture()
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 void source().then(url=>new T.ImageLoader().load(url,image=>{map.image=image;map.needsUpdate=true}),()=>{})
 return map
}
