import {landscapeHeight} from './grounds.ts'
import {campusGround} from '../../world/campus-pilot/layout.ts'
import {campusDistricts,campusAthletics,campusGreen} from './masterplan-layout.ts'
const plots=[...campusDistricts,{...campusAthletics,d:campusAthletics.d+9},{x:campusGreen.x,z:campusGreen.z,w:campusGreen.r*2,d:campusGreen.r*2}]
export const mountainTerrain={width:480,depth:420,n:105,m:100,z:-18} as const
const smooth=(t:number)=>{const n=Math.max(0,Math.min(1,t));return n*n*(3-2*n)}
// Invented enclosing wooded mountain bowl. Broader shoulders rise to the
// sides and rear, while the iconic civic forecourt keeps its native elevation.
function scenic(x:number,z:number){
 const ridge=35*Math.exp(-((x+126)**2/1900+(z+42)**2/10500))
  +42*Math.exp(-((x-134)**2/2300+(z+62)**2/8500))
  +47*Math.exp(-((x+55)**2/4300+(z+150)**2/1900))
  +34*Math.exp(-((x-78)**2/3700+(z+158)**2/1800))
  +20*Math.exp(-((x-12)**2/8200+(z+202)**2/2300))
 const edge=smooth(Math.max(Math.abs(x+7)-33,-z-37,0)/43)
 const detail=1.3*Math.sin(x*.072+z*.045)*Math.cos(z*.092-x*.026)+.7*Math.sin(x*.19+z*.13)
 return landscapeHeight(x,z)+edge*(ridge+detail)
}
// Cohesive foothill grade for clustered terraces; avoid per-building peaks.
export function terraceLevel(x:number,z:number){
 const gradual=Math.max(0,-z-55)*.15+Math.max(0,Math.abs(x)-58)*.045
 return campusGround(x,z)+gradual+.20*(scenic(x,z)-landscapeHeight(x,z))
}
export function masterplanHeight(x:number,z:number){
 const natural=scenic(x,z)
 for(const b of plots)if(Math.abs(x-b.x)<=b.w/2&&Math.abs(z-b.z)<=b.d/2)return terraceLevel(b.x,b.z)
 if(Math.abs(x+13)<8&&z>=-62&&z<=36)return landscapeHeight(x,z)
 if(x>-5&&x<35&&z>-33&&z<34)return landscapeHeight(x,z)
 let weight=0,total=0,target=0,nearest=Infinity,closest=natural
 for(const b of plots){
  const dx=Math.max(0,Math.abs(x-b.x)-b.w/2),dz=Math.max(0,Math.abs(z-b.z)-b.d/2)
  const dist=Math.hypot(dx,dz),level=terraceLevel(b.x,b.z)
  if(dist<nearest){nearest=dist;closest=level}
  const w=1-smooth(Math.max(0,dist-4.4)/18)
  if(w>0){weight=Math.max(weight,w);total+=w*w;target+=w*w*level}
 }
 if(nearest<=4.4)return closest
 return total?natural+(target/total-natural)*weight:natural
}
// Exact barycentric interpolation of the rendered wide terrain triangles.
// All broad conceptual terraces and decorative ribbons share this surface.
export function masterplanSurfaceY(x:number,z:number){
 const {width,depth,n,m,z:cz}=mountainTerrain,x0=-width/2,z0=cz-depth/2
 const fu=Math.max(0,Math.min(n-1e-8,(x-x0)/width*n)),fv=Math.max(0,Math.min(m-1e-8,(z-z0)/depth*m))
 const i=Math.floor(fu),j=Math.floor(fv),u=fu-i,v=fv-j
 const ax=x0+i*width/n,az=z0+j*depth/m,bx=ax+width/n,bz=az+depth/m
 const a=masterplanHeight(ax,az),b=masterplanHeight(ax,bz),c=masterplanHeight(bx,bz),d=masterplanHeight(bx,az)
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(d-c)*(1-v)+(b-c)*(1-u)
}
