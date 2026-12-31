import * as T from 'three'

// Living fire for bowls and torches: soft tongues that lick upward, and sparks
// that leave them. One mesh; the clock moves it on the graphics card.
export type Fire={x:number,y:number,z:number,size:number,sparks?:number}
export function fire(parent:T.Object3D,places:readonly Fire[],inner=0xffe27a,outer=0xff4a10){
 const pos:number[]=[],lick:number[]=[],heart:number[]=[],faces:number[]=[]
 const tongue=[[.0,.3],[.12,.46],[.32,.5],[.55,.36],[.78,.17],[1,0]] as const,around=8
 places.forEach(({x,y,z,size,sparks=5},f)=>{
  for(let j=0;j<6;j++){
   const a=j*2.4,off=j?.26*size:0,tall=size*(j?.75+.25*Math.sin(j*2.7)**2:1.35),wide=size*(j?.5:.8),first=pos.length/3
   for(const [u,r] of tongue)for(let i=0;i<around;i++){
    const t=i*Math.PI*2/around
    pos.push(x+off*Math.cos(a)+r*wide*Math.cos(t),y+u*tall,z+off*Math.sin(a)+r*wide*Math.sin(t))
    lick.push(u,j*1.7+f*2.1,size,0);heart.push(0,0,0)
   }
   for(let k=1;k<tongue.length;k++)for(let i=0;i<around;i++){const p=first+(k-1)*around+i,q=first+(k-1)*around+(i+1)%around;faces.push(p,p+around,q,q,p+around,q+around)}
  }
  for(let j=0;j<sparks;j++){
   const first=pos.length/3,r=.035*size**.5
   for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]] as const){pos.push(x+a*r,y+size*.6+b*r,z+c*r);lick.push(.5,j/sparks+f*.37,size,1);heart.push(x,y+size*.6,z)}
   for(const [a,b,c] of [[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]] as const)faces.push(first+a,first+b,first+c)
  }
 })
 const g=new T.BufferGeometry(),time={value:0}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('lick',new T.Float32BufferAttribute(lick,4));g.setAttribute('heart',new T.Float32BufferAttribute(heart,3));g.setIndex(faces)
 const material=new T.MeshBasicMaterial({side:T.DoubleSide})
 material.customProgramCacheKey=()=>'landmark-fire'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{burn:time,innerFlame:{value:new T.Color(inner)},outerFlame:{value:new T.Color(outer)}})
  shader.vertexShader='uniform float burn;attribute vec4 lick;attribute vec3 heart;varying vec2 vLick;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float u=lick.x,size=lick.z,beat=burn*5.+lick.y*3.;
   if(lick.w<.5){
    transformed.x+=size*.2*u*u*sin(beat-u*5.);transformed.z+=size*.16*u*u*cos(beat*.83-u*4.);
    transformed.y+=size*.3*u*(.5+.5*sin(beat*1.37));
    vLick=vec2(u,0.);
   }else{
    float life=fract(burn*.42+lick.y),a=lick.y*39.;
    transformed=heart+(transformed-heart)*(1.-life)+size*vec3(.5*life*sin(a+life*5.),2.6*life,.5*life*cos(a+life*4.));
    vLick=vec2(life*.7,1.);
   }
  `)
  shader.fragmentShader='uniform vec3 innerFlame,outerFlame;varying vec2 vLick;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(innerFlame,outerFlame,smoothstep(.12,.72,vLick.x));')
 }
 const mesh=new T.Mesh(g,material);mesh.name='landmark-fire';mesh.frustumCulled=false;parent.add(mesh)
 return (t:number)=>{time.value=t}
}
