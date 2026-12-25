import * as T from 'three'

// Panes and small lamps that wake up with the dusk. One material per tint is
// shared by every house, so a whole village lights up with a few writes.
type Pane={material:T.MeshStandardMaterial,day:number,night:number}
const panes=new Map<string,Pane>()
const level={value:0}
export const duskLevel:{readonly value:number}=level
const warm=new T.Color(0xffa63d)
export function litGlass(mesh:T.Mesh,color:number,day=0,night=.92){
 const key=color+'/'+day+'/'+night
 let pane=panes.get(key)
 if(!pane){
  const material=new T.MeshStandardMaterial({color,roughness:.42,emissive:new T.Color(color).lerp(warm,.42)})
  material.name='lit-glass'
  pane={material,day,night}
  material.emissiveIntensity=day+(night-day)*level.value
  panes.set(key,pane)
 }
 mesh.material=pane.material
 return mesh
}
export function windowGlow(night:number){
 level.value=night
 beam.visible=night>.001
 for(const {material,day,night:lit} of panes.values())material.emissiveIntensity=day+(lit-day)*night
}

// Light spilling from the front windows onto level ground. It never casts or
// receives a shadow, and costs nothing by day because it is not drawn.
const spill=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const beam=new T.ShaderMaterial({
 uniforms:{level},visible:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 vertexShader:'varying vec2 p;void main(){p=vec2(uv.x*2.-1.,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float level;varying vec2 p;
 void main(){
  float away=p.y;
  float offset=(abs(p.x)-.36*(1.+.25*away))/(.2+.16*away);
  float two=exp(-offset*offset);
  float glow=level*.42*two*smoothstep(0.,.1,away)*pow(1.-away,1.5);
  gl_FragColor=vec4(1.,.63,.26,glow);
  #include <colorspace_fragment>
 }`
})
export function windowSpill(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number){
 const m=new T.Mesh(spill,beam)
 m.name='window-spill'
 m.position.set(x,y,z)
 m.scale.set(w,1,d)
 parent.add(m)
 return m
}
