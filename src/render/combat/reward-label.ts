import * as T from 'three'
type Spot={x:number,y:number,z:number}
const width=512,height=144,shown=2.4,count=5
const pop=(age:number)=>age<.16?1.18*age/.16:age<.28?1.18-.18*(age-.16)/.12:1
function write(canvas:HTMLCanvasElement,text:string,big:boolean){
 const pen=canvas.getContext?.('2d');if(!pen)return
 pen.clearRect(0,0,width,height);pen.font='bold 82px Jua,sans-serif';pen.textBaseline='middle';pen.lineJoin='round'
 const wide=Math.min(380,pen.measureText(text).width),x=(width-wide-92)/2,y=height/2
 pen.fillStyle='#5b3a1c';pen.beginPath();pen.arc(x+38,y,42,0,7);pen.fill()
 pen.fillStyle='#ffc93c';pen.beginPath();pen.arc(x+38,y,35,0,7);pen.fill()
 pen.strokeStyle='#e79a17';pen.lineWidth=6;pen.beginPath();pen.arc(x+38,y,23,0,7);pen.stroke()
 pen.fillStyle='#fff3bd';pen.beginPath();pen.arc(x+27,y-13,7,0,7);pen.fill()
 pen.strokeStyle='#5b3a1c';pen.lineWidth=18;pen.strokeText(text,x+92,y+5,380)
 pen.fillStyle=big?'#ffd84d':'#fffbe8';pen.fillText(text,x+92,y+5,380)
}
/** The amount a beaten monster paid, right where it fell. It keeps one size on the screen and lies over everything, so it cannot be missed. */
export function rewardLabel(scene:T.Object3D){
 const all:{sprite:T.Sprite,canvas?:HTMLCanvasElement,at:Spot,born:number,text:string}[]=[]
 let last=0
 function make(){
  const canvas=typeof document==='undefined'?undefined:document.createElement('canvas')
  if(canvas){canvas.width=width;canvas.height=height}
  const map=canvas?new T.CanvasTexture(canvas):new T.Texture();map.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false,sizeAttenuation:false}))
  sprite.name='reward-label';sprite.renderOrder=30;sprite.visible=false;scene.add(sprite)
  return {sprite,canvas,at:{x:0,y:0,z:0},born:-Infinity,text:''}
 }
 return {
  show(text:string,at:Spot,t:number,big=false){
   let l=all.find(l=>!l.sprite.visible)
   if(!l&&all.length<count)all.push(l=make())
   l??=all.reduce((a,b)=>a.born<b.born?a:b)
   // Two that fall on one spot are read one above the other.
   const near=all.filter(o=>o!==l&&o.sprite.visible&&Math.hypot(o.at.x-at.x,o.at.z-at.z)<2).length
   l.at={x:at.x,y:at.y+2+near*.8,z:at.z};l.born=t;l.text=text;l.sprite.visible=true
   if(l.canvas){write(l.canvas,text,big);l.sprite.material.map!.needsUpdate=true}
  },
  tick(t:number){
   last=t
   for(const {sprite,at,born} of all){
    if(!sprite.visible)continue
    const age=t-born
    if(age<0||age>shown){sprite.visible=false;continue}
    const size=(globalThis.innerWidth<globalThis.innerHeight?.047:.062)*Math.max(.01,pop(age))
    sprite.position.set(at.x,at.y+.7*Math.min(1,age/shown),at.z);sprite.scale.set(size*width/height,size,1)
    sprite.material.opacity=Math.min(1,(shown-age)/.4)
   }
  },
  clear(){for(const l of all)l.sprite.visible=false},
  texts:()=>all.filter(l=>l.sprite.visible&&last-l.born<=shown).map(l=>l.text)
 }
}
