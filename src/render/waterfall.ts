import * as T from 'three'

export function waterfall(width:number,end:number,h:number,time:{value:number}){
 const geo=new T.PlaneGeometry(2,1,20,64)
 const p=geo.attributes.position!
 const path=new T.CatmullRomCurve3([
  new T.Vector3(0,.21,.38),new T.Vector3(0,.23,end*.72),
  new T.Vector3(0,.22,end-.21),new T.Vector3(0,-.28,end+.18),
  new T.Vector3(0,-2,end+.64),new T.Vector3(0,-h-5.2,end+1.1)])
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),t=.5-p.getY(i),q=path.getPoint(t)
  const flare=1+.29*t**4+.05*Math.cos(12*t)
  p.setXYZ(i,width*u*flare,q.y+.045*Math.cos(u*6),q.z+.075*Math.sin(u*9+t*2))
 }
 return new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{time},side:T.DoubleSide,transparent:true,
  vertexShader:`
   varying vec2 st;
   uniform float time;
   void main(){
    st=vec2(uv.x,1.-uv.y);
    vec3 p=position;
    p.x+=.065*sin(13.*st.y-3.*time+st.x*6.)*st.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform float time;
   void main(){
    float v=st.y*24.-time*5.;
    float u=st.x+.013*sin(v+st.x*10.);
    float streak=sin(36.*u+sin(v*.65))*cos(19.*u-v*.33)+.45*cos(71.*u+v);
    float foam=smoothstep(.48,1.4,streak)+smoothstep(.4,.5,abs(u-.5));
    vec3 col=mix(vec3(.03,.62,.81),vec3(.68,.99,1.),smoothstep(.47,.96,st.y));
    col=mix(col,vec3(1.),clamp(foam*.78+.11*streak,0.,1.));
    gl_FragColor=vec4(col,.94*(1.-smoothstep(.83,1.,st.y)));
    #include <colorspace_fragment>
   }`
 }))
}
