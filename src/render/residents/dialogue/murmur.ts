import * as T from 'three'
// A little thought cloud over whoever is listening, visible from across the
// square. Three pictures share one canvas each: the dots fill in one by one.
let pictures:T.Texture[]|undefined
function draw(){
 return [1,2,3].map(n=>{
  if(typeof document==='undefined')return new T.Texture()
  const canvas=document.createElement('canvas');canvas.width=192;canvas.height=160
  const pen=canvas.getContext('2d')!
  const cloud=(grow:number)=>{
   pen.beginPath()
   for(const [x,y,r] of [[52,64,34],[88,46,38],[130,54,36],[146,78,26],[104,82,34],[62,84,26]] as const){pen.moveTo(x+r+grow,y);pen.arc(x,y,r+grow,0,7)}
   for(const [x,y,r] of [[60,126,11],[42,146,6]] as const){pen.moveTo(x+r+grow,y);pen.arc(x,y,r+grow,0,7)}
   pen.fill()
  }
  pen.fillStyle='#d8c096';cloud(5);pen.fillStyle='#fffaea';cloud(0)
  pen.fillStyle='#5f4636'
  for(let i=0;i<n;i++){pen.beginPath();pen.arc(66+i*34,67,9,0,7);pen.fill()}
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
  return texture
 })
}
export function murmurs(scene:T.Object3D,count=2){
 const clouds=Array.from({length:count},()=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,fog:false}))
  sprite.name='murmur';sprite.visible=false;sprite.center.set(.22,0);scene.add(sprite)
  return sprite
 })
 return (t:number,heads:readonly T.Vector3[])=>clouds.forEach((sprite,i)=>{
  const head=heads[i]
  sprite.visible=!!head
  if(!head)return
  pictures??=draw()
  const map=pictures[Math.floor(t*1.6+i)%3]!
  if(sprite.material.map!==map){const first=!sprite.material.map;sprite.material.map=map;if(first)sprite.material.needsUpdate=true}
  const bob=1+.03*Math.sin(t*2.4+i)
  sprite.position.set(head.x+.35,head.y+.12+.04*Math.sin(t*1.9+i),head.z);sprite.scale.set(1.3*bob,1.083*bob,1)
 })
}
