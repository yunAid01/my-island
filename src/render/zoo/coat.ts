import * as T from 'three'
import {finishes,grainTile} from '../parts/material-grain.ts'

// Coats are drawn from where each bit of skin sits on the standing animal, so
// stripes and patches stay sharp up close and stay put while the body bends.
const TOOLS=`float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float haze(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(hash3(i),hash3(i+e.yxx),f.x),mix(hash3(i+e.xyx),hash3(i+e.yyx),f.x),f.y),mix(mix(hash3(i+e.xxy),hash3(i+e.yxy),f.x),mix(hash3(i+e.xyy),hash3(i+1.),f.x),f.y),f.z);}
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=i+g,o=vec3(hash3(q),hash3(q+7.3),hash3(q+3.1)),d=g+.15+.7*o-f;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(vec2(a,b));}
float edge(float v,float at,float soft){float w=max(fwidth(v)*.8,soft);return smoothstep(at-w,at+w,v);}`
const sun=new Map<string,T.MeshStandardMaterial>()
// The same grain, warm shade below and matt surface as the shopkeepers and pets of 꾸익섬.
const bare:readonly string[]=['elephant','rhino','seal']
/** `half`: half the animal's size in metres; big ones get bigger tufts, so all look equally furry on screen. `coat`: GLSL that changes `c`, the painted colour, from `p` (metres on the standing animal) and `n` (which way the skin faces). */
export function coatMaterial(name:string,coat:string,half:number){
 const {uv,sample}=finishes[bare.includes(name)?'stone':'fur']
 const old=sun.get(name);if(old)return old
 const m=new T.MeshStandardMaterial({name:'Zoo '+name,vertexColors:true,roughness:.93})
 m.customProgramCacheKey=()=>'zoo-'+name
 m.onBeforeCompile=s=>{
  s.uniforms.islandGrain={value:grainTile()}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float plain;varying vec3 vStand,vWay;varying float vPlain;').replace('#include <begin_vertex>','#include <begin_vertex>\nvStand=position;vWay=normal;vPlain=plain;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vStand,vWay;varying float vPlain;uniform sampler2D islandGrain;float grainTone;\n'+TOOLS)
   .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 p=vStand,n=normalize(vWay),c=diffuseColor.rgb;
    if(vPlain<.5){${coat}
    }
    p*=${Math.min(1,.8/half).toFixed(3)};vec4 g=texture2D(islandGrain,${uv})-.5;grainTone=vPlain<1.5?${sample}:0.;c*=1.+grainTone;
    if(vPlain<1.5)c*=1.-vec3(.87,1.,.54)*.2*smoothstep(.35,-1.,n.y);
    diffuseColor.rgb=c;}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vPlain>1.5?.24:clamp(roughnessFactor-grainTone*.56,.12,1.);')
 }
 sun.set(name,m);return m
}
