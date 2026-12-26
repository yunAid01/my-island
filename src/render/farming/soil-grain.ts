import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three'

// One small seamless soil grain shared by every row and bed. Periodic noise
// keeps the transitions smooth where cells meet and minifies without shimmer.
function soilGrain(){
 const size=128,data=new Uint8Array(size*size*4)
 const hash=(x:number,y:number)=>{let h=Math.imul(x+17,374761393)^Math.imul(y+71,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
 const blend=(a:number,b:number,t:number)=>a+(b-a)*t
 function layer(x:number,y:number,n:number){
  const xx=x*n/size,yy=y*n/size,a=Math.floor(xx),b=Math.floor(yy),u=xx-a,v=yy-b
  const sx=u*u*(3-2*u),sy=v*v*(3-2*v)
  return blend(blend(hash(a%n,b%n),hash((a+1)%n,b%n),sx),blend(hash(a%n,(b+1)%n),hash((a+1)%n,(b+1)%n),sx),sy)
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const low=layer(x,y,8),mid=layer(x,y,24),grain=hash(x,y)
  const grit=mid<.24&&grain<.48?.7:1
  const l=Math.round((.81+.15*low+.065*mid)*grit*255),at=(y*size+x)*4
  data[at]=l;data[at+1]=Math.round(l*.98);data[at+2]=Math.round(l*.95);data[at+3]=255
 }
 const map=new DataTexture(data,size,size)
 map.name='shared-tilled-soil-grain';map.wrapS=map.wrapT=RepeatWrapping
 map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export const tilledSoilGrain=soilGrain()
