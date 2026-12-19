import * as T from 'three'
import type {Region} from '../world/terrain.ts'
const pattern={
 home:'0.12*grain+.07*sin(3.*p.x+sin(5.*p.y))*sin(4.*p.y)',
 sky:'0.09*grain+.09*sin(p.x*4.+sin(p.y*2.))*cos(6.*p.y)',
 ice:'0.09*grain+.28*pow(1.-abs(sin(p.x+.35*p.y+sin(p.y*.73))),24.)',
 lava:'0.24*grain-.24*pow(1.-abs(sin(p.x*2.+sin(p.y*3.)+grain*.25)),6.)',
 desert:'0.09*grain+.12*sin(p.y*10.+2.*sin(p.x*1.5+p.y)+sin(p.x*3.))',
 deep:'0.11*grain+.08*sin(p.y*7.+sin(p.x+p.y))',
 squirrel:'0.13*grain+.14*sin(p.x*4.+p.y*.76+3.*sin(p.y*.91))',
 amazon:'0.22*grain+.08*sin(6.*p.x+2.*sin(3.*p.y))*cos(p.y*7.)'
}
export function surface(id:Region){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:id==='ice'?.38:.92})
 const time={value:0}
 mat.customProgramCacheKey=()=>id
 mat.onBeforeCompile=shader=>{
  shader.uniforms.tide=time
  shader.vertexShader='varying vec2 landUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   landUV=(modelMatrix*vec4(position,1.)).xz;
  `)
  shader.fragmentShader='varying vec2 landUV;\nuniform float tide;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=landUV;
   vec3 q=fract(vec3(floor(p*19.),p.x>0.?1.:0.)*.1031);
   q+=dot(q,q.yzx+33.33);
   float grain=fract((q.x+q.y)*q.z)-.5;
   float fade=1.-smoothstep(.08,.38,length(fwidth(p)));
   diffuseColor.rgb*=1.+fade*(${pattern[id]});
   ${id==='deep'?`
    vec2 u=p*.94;
    for(int j=0;j<3;j++)u+=.55*sin(u.yx*1.4+tide*.57+float(j));
    float glow=pow(max(0.,1.-abs(sin(u.x)+cos(u.y+tide*.32))),6.);
    diffuseColor.rgb+=vec3(.11,.35,.29)*glow;
   `:''}
  `)
 }
 return {mat,time}
}
