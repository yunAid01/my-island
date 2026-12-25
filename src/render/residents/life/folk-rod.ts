import * as T from 'three'
// A neighbour's plain bamboo rod with a bobbing float. Made the first time
// somebody sits down to fish, shown only while they do.
const bamboo=new T.MeshStandardMaterial({color:0xb98a4a,roughness:.7}),thread=new T.MeshStandardMaterial({color:0xfafafa,roughness:.6}),red=new T.MeshStandardMaterial({color:0xe2553f,roughness:.5})
const hole=new T.MeshStandardMaterial({color:0x1f6f9c,roughness:.25}),rim=new T.MeshStandardMaterial({color:0xeaf7ff,roughness:.8})
export function angler(model:T.Group,ice=false){
 let rod:T.Group|undefined,float:T.Mesh|undefined,line:T.Mesh|undefined
 // `surface` is the height of the water above the angler's feet.
 return (on:boolean,t:number,surface=0)=>{
  if(!on){if(rod)rod.visible=false;return}
  if(!rod){
   rod=new T.Group();rod.name='folk-rod'
   const pole=new T.Mesh(new T.CylinderGeometry(.009,.024,1.9,8),bamboo)
   pole.position.set(0,1.18,1.18);pole.rotation.x=1.05;pole.castShadow=true
   line=new T.Mesh(new T.CylinderGeometry(.005,.005,1,5),thread)
   float=new T.Mesh(new T.SphereGeometry(.065,12,9),red)
   rod.add(pole,line,float);model.add(rod)
   if(ice){
    // A round hole sawn through the ice, with the shavings heaped around it.
    const water=new T.Mesh(new T.CylinderGeometry(.3,.3,.02,24),hole),edge=new T.Mesh(new T.TorusGeometry(.32,.07,8,26),rim)
    water.position.set(0,.03,2.02);edge.position.set(0,.03,2.02);edge.rotation.x=Math.PI/2;edge.scale.z=.6;edge.receiveShadow=true
    rod.add(water,edge)
   }
  }
  rod.visible=true
  // The float sinks for a moment whenever something takes the bait.
  const bite=Math.max(0,Math.sin(t*.7))**12,low=(ice?.06:surface+.03)+.025*Math.sin(t*2.1)-.1*bite,top=1.65
  float!.position.set(0,low,2.02);line!.position.set(0,(top+low)/2,2.01);line!.scale.y=top-low
  rod.rotation.x=-.05*bite
 }
}
