import {trailExtent} from '../../world/land/scale.ts'
import {trailShading} from '../land/trail-shading.ts'
import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {grainTile} from './material-grain.ts'
import {lawnNoise,lawnShading} from '../land/meadow-shading.ts'
const pattern={
 home:'0.12*grain+.07*sin(3.*p.x+sin(5.*p.y))*sin(4.*p.y)',
 sky:'0.09*grain+.09*sin(p.x*4.+sin(p.y*2.))*cos(6.*p.y)',
 ice:'0.09*grain+.28*pow(1.-abs(sin(p.x+.35*p.y+sin(p.y*.73))),24.)',
 lava:'0.24*grain-.24*pow(1.-abs(sin(p.x*2.+sin(p.y*3.)+grain*.25)),6.)',
 desert:'0.09*grain+.12*sin(p.y*10.+2.*sin(p.x*1.5+p.y)+sin(p.x*3.))',
 deep:'0.11*grain+.08*sin(p.y*7.+sin(p.x+p.y))',
 moon:'0.18*grain+.082*sin(p.x*13.+cos(p.y*7.))*cos(9.*p.y)',
 squirrel:'0.13*grain+.14*sin(p.x*4.+p.y*.76+3.*sin(p.y*.91))',
 amazon:'0.22*grain+.08*sin(6.*p.x+2.*sin(3.*p.y))*cos(p.y*7.)'
}
export const paving={
 home:0,sky:0xf7d99c,ice:0x9aabc4,lava:0xd89d71,desert:0xe2b39b,
 deep:0xc6ffdc,moon:0xc5b2f4,squirrel:0xf3d2a2,amazon:0xe4c483
}
export function surface(id:Region,mask?:T.DataTexture){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:id==='ice'?.38:.92})
 const time={value:0}
 if(mask)mat.addEventListener('dispose',()=>mask.dispose())
 mat.customProgramCacheKey=()=>id+(mask?'_paved':'')+'_shore-v3'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.tide=time
  if(id==='home')shader.uniforms.islandGrain={value:grainTile()}
  if(mask){
   shader.uniforms.trails={value:mask}
   shader.uniforms.stone={value:new T.Color(paving[id])}
   shader.fragmentShader='uniform sampler2D trails;\nuniform vec3 stone;\n'+shader.fragmentShader
  }
  shader.vertexShader='varying vec2 landLocal; varying vec2 landUV; varying float landHeight; varying float landSlope;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   landHeight=position.y;
   landLocal=position.xz;
   landSlope=1.-normal.y;
   landUV=(modelMatrix*vec4(position,1.)).xz;
  `)
  const noise=id==='home'?lawnNoise:id==='lava'?`
   vec3 ember;
   float lavaHash(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
   float lavaNoise(vec2 x){
    vec2 i=floor(x),f=fract(x),u=f*f*(3.-2.*f);
    return mix(mix(lavaHash(i),lavaHash(i+vec2(1,0)),u.x),mix(lavaHash(i+vec2(0,1)),lavaHash(i+vec2(1,1)),u.x),u.y);
   }
  `:''
  shader.fragmentShader='varying vec2 landLocal; varying vec2 landUV; varying float landHeight; varying float landSlope;\nuniform float tide;\n'+noise+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=landUV;
   vec3 q=fract(vec3(floor(p*19.),p.x>0.?1.:0.)*.1031);
   q+=dot(q,q.yzx+33.33);
   float grain=fract((q.x+q.y)*q.z)-.5;
   float fade=1.-smoothstep(.08,.38,length(fwidth(p)));
   ${id==='home'?lawnShading(pattern[id]):`
   vec2 cell=p*2.6;
   vec2 tile=floor(cell);
   vec2 local=fract(cell)-.5;
   float seed=fract(sin(dot(tile,vec2(13.17,41.71)))*415.76);
   local.x+=.28*sin(41.*seed);
   local.y+=.25*cos(67.*seed);
   float mark=1.-smoothstep(.085,.15,abs(local.x)+abs(local.y*.87+.07*seed));
   diffuseColor.rgb*=1.+fade*(.16*mark*(seed-.25)+.036*sin(.72*p.x+sin(p.y))*cos(.95*p.y)+${pattern[id]});
   `}
   ${['home','amazon','desert','ice','squirrel'].includes(id)?`
    // Darker saturated wet sand follows the original waterline, with
    // an irregular drying band above it. Slope gating avoids false seams
    // on vertical rock faces; all heights and water boundaries are untouched.
    float wetMask=smoothstep(-.80,-.68,landHeight)*(1.-smoothstep(-.61,-.37,landHeight));
    float sandMask=smoothstep(-.70,-.63,landHeight)*(1.-smoothstep(-.27,-.11,landHeight))*(1.-smoothstep(.09,.29,landSlope));
    float damp=smoothstep(-.69,-.62,landHeight)*(1.-smoothstep(-.52,-.32,landHeight+.033*sin(p.x*3.2+sin(p.y*2.3))));
    vec3 sandTint=${id==='ice'?'vec3(.84,.91,.97)':id==='amazon'?'vec3(.79,.84,.70)':'vec3(.85,.82,.72)'};
    diffuseColor.rgb*=mix(vec3(1.),sandTint,max(.32*wetMask,damp*sandMask*.68));
    float sandTrace=sin(p.x*9.4+p.y*5.8+1.2*sin(p.y*4.))*.023;
    diffuseColor.rgb*=1.+fade*sandMask*(sandTrace+.052*grain);
   `:''
   }
   ${id==='deep'?'':`
    // Sedimentary strata on cliff faces: wavy beds of alternating hardness,
    // a pale cap where the bed weathers out and a darker seam beneath it.
    float cliff=smoothstep(.2,.48,landSlope)*smoothstep(-.35,.1,landHeight);
    ${id==='home'?`// Long, nearly level beds: short waves turn into zigzags along the hill.
    float bed=landHeight*3.3+.55*(lawnNoise(p*.13)-.5)+.3*(lawnNoise(p*.37+5.1)-.5)+.12*sin(.21*p.x-.17*p.y);`:
     'float bed=landHeight*3.3+.42*sin(.83*p.x+.6*sin(1.3*p.y))+.24*sin(2.1*p.y-p.x);'}
    float layer=fract(bed);
    float band=fract(sin(floor(bed)*91.7)*437.1);
    float strata=(.24*band-.12)-.24*smoothstep(.7,.97,layer)+.14*smoothstep(.0,.06,layer)*(1.-smoothstep(.06,.24,layer));
    float crack=1.-smoothstep(.0,.06,abs(sin(p.x*3.7+sin(bed*1.3)*.8+p.y*2.9)));
    diffuseColor.rgb*=1.+cliff*(strata-.16*crack*step(.5,band));
   `}
   ${id==='moon'?`
    float aurora=.5+.5*sin(.157*p.y-.097*p.x+.59*sin(.14*p.x)+tide*.24);
    diffuseColor.rgb*=vec3(.41,.42,.72);
    diffuseColor.rgb+=mix(vec3(.12,.035,.21),vec3(.08,.25,.41),aurora)*(.4+.6*aurora);
    diffuseColor.rgb+=vec3(.52,.71,1.)*mark*step(.955,seed)*(.5+.5*sin(tide*2.+seed*936.));
   `:''}
   ${id==='deep'?`
    vec2 u=p*.94;
    for(int j=0;j<3;j++)u+=.55*sin(u.yx*1.4+tide*.57+float(j));
    float glow=pow(max(0.,1.-abs(sin(u.x)+cos(u.y+tide*.32))),6.);
    diffuseColor.rgb+=vec3(.11,.35,.29)*glow;
   `:''}
   ${id==='lava'?`
    // Molten channels: same course as the terrain, but smooth at any distance.
    // A dark crust frames them and paler plates drift slowly on top.
    vec2 lv=landLocal+vec2(0.,2.);
    float wob=.05*sin(p.x*1.9+sin(p.y*1.3))+.03*sin(p.y*4.1+p.x);
    float vent=1.56-length(lv)+wob;
    float seam=abs(sin(atan(lv.y,lv.x)*3.+.37*sin(landHeight*1.7)+wob*.5));
    float channel=min(min((.123-seam)*length(lv)*.34,(landHeight-.37)*.6),(10.6-length(lv))*.12);
    ${mask?`channel-=.7*texture2D(trails,p/${trailExtent.toFixed(6)}+.5).g;`:''}
    float flow=max(vent,channel);
    float heat=smoothstep(-.012,.03,flow);
    float bank=smoothstep(-.13,-.02,flow)*(1.-heat);
    float plates=lavaNoise(p*.62+vec2(0.,tide*.05))*.65+lavaNoise(p*1.5-tide*.04)*.35;
    float skin=smoothstep(.5,.62,plates)*smoothstep(.04,.2,flow);
    vec3 molten=mix(vec3(1.,.13,.012),vec3(1.,.5,.07),smoothstep(.0,.16,flow)*(1.-plates*.55));
    molten=mix(molten,vec3(.42,.035,.012),skin*.72);
    diffuseColor.rgb*=1.-.5*bank;
    diffuseColor.rgb=mix(diffuseColor.rgb,molten*.35,heat);
    ember=molten*heat*.8+vec3(.55,.08,.01)*bank*.3;
   `:''}
   ${mask?trailShading(id):''}
  `)
  if(id==='lava')shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n   totalEmissiveRadiance+=ember;')
 }
 return {mat,time}
}
