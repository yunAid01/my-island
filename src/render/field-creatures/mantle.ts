import type {Carve} from './profiles.ts'
import type {Stroke} from '../monsters/monster-sculpt.ts'
import {sides,ivory,gold} from '../monsters/monster-species.ts'
import {vane} from '../monsters/monster-vane.ts'
import {hide} from '../monsters/monster-hide.ts'
import {bird,spread} from './flight.ts'
const {cos,sin,PI}=Math

export const trunk:Carve=(p,m)=>{
 const {kind:k,c,a,d,len:r,w,lo,hi,rump,neck}=m
 const armour=k==='crab'||k==='lunar'||k==='crawler'
 hide(p,[[-r,0,0,0],[-.79*r,w*.68,-lo*.61,rump*.75],[-.47*r,w*.973,-lo*.863,rump],
  [0,w,-lo,hi*.94],[.41*r,w*.941,-lo*.96,hi],[.753*r,w*.697,-lo*.53,hi*.649],[r,0,0,0]],c,armour?d:ivory,armour?.589:.89)
 if(neck>hi*.72)p.stroke(c,[[0,0,r*.326,w*.79],[0,neck*.527,r*.58,w*.68],[0,neck,r*.716,w*.474]],k==='vulture'?a:c,10)
 if(k==='morel'||k==='jelly'){
  const cap=k==='morel',h=cap?.594:.181
  if(cap)p.stroke(ivory,[[0,.238,.048,.14],[0,.417,0,.195],[0,.59,0,.236]])
  for(let i=0;i<13;i++){
   const t=i*2*PI/13
   vane(p,cap?a:c,cap?0xffca75:a,[0,h+.279,0],[.535*cos(t),h-.092,.535*sin(t)],.161,.109,true)
   if(cap&&i%3===0)p.part('bead',ivory,.353*cos(t),h+.195,.353*sin(t),.064,.056,.064)
  }
  p.part('cheeks',cap?a:c,0,h,0,.477,.229,.474)
 }else if(k==='hermit'){
  p.part('cheeks',a,0,.238,-.165,.409,.451,.378)
  const shell:Stroke[]=[]
  for(let i=0;i<26;i++){
   const t=i*.443,radius=.383-i*.013
   shell.push([radius*cos(t),.271+radius*sin(t),-.22-.016*i,.11-.003*i])
  }
  p.stroke(0xf0c18e,shell,ivory,8)
  for(const s of sides)for(let i=0;i<3;i++)p.part('plume',i%2?0xe6ac76:ivory,s*.336,.267+i*.062,-.147,.057,.226,.061,0,1.125-i*.27)
 }else if(k==='tortoise'){
  for(let j=0;j<9;j++){
   const t=j*PI*2/9
   p.part('rock',j%2?d:c,.337*cos(t),.178,.347*sin(t),.184,.174,.191)
   p.part('rock',a,.316*cos(t),.284,.292*sin(t),.14,.059,.156)
   p.part('rock',d,.187*cos(t),.423,.186*sin(t),.116,.19,.116,-.246*cos(t))
  }
  p.part('rock',gold,0,.551,0,.18,.075,.186)
 }else if(k==='pangolin'||k==='crawler'){
  for(let i=0;i<7;i++){
   const z=r*(.675-.208*i),width=w*(1-.033*(i-3)**2)
   p.part('shield',i%2?d:c,0,.056,z,width*1.03,.227,hi*.86,1.57*2,1.237)
   for(const s of sides)vane(p,i%2?c:d,a,[0,hi*.84,z],[s*width*1.13,0,z-.167],.112,.068,true)
  }
 }else if(k==='cobra'){
  for(const s of sides){
   p.part('shield',d,s*.166,.026,-.073,.201,.344,.099,-s*.283)
   p.part('shield',a,s*.219,.097,-.014,.092,.145,.066,-s*.42)
  }
  p.stroke(c,[[0,-.502,-.089,.124],[0,-.203,.052,.131],[0,.084,0,.173]])
 }else if(k==='griffin')for(const s of sides){
  spread(p,m,s)
  for(let j=0;j<4;j++)vane(p,j?c:ivory,a,[s*.196,.159,.029],[s*(.565+.064*j),.729-.112*j,-.32],.093)
 }
 else if(k==='firefly')p.part('cheeks',a,0,-.059,-.337,.198,.191,.263)
 else if(k==='orbit')for(const s of sides)p.part('crystal',d,s*.208,0,0,.168,.396,.147,-s*.417)
 else if(k==='mantis'||k==='locust'){
  if(k==='locust')for(const s of sides)p.stroke(d,[[s*.083,0,.056,.068],[s*.213,.21,-.223,.079],[s*.252,-.227,-.372,.031],[s*.244,-.396,-.513,.009]],a)
  for(const s of sides)p.part('shield',k==='locust'?a:d,s*.093,.084,-.242,.126,.458,.113,-s*.147,1.584)
 }else if(k==='walrus'||k==='puffin'||k==='vulture'||k==='hummer'){
  for(const s of sides)vane(p,k==='hummer'?a:ivory,k==='puffin'?a:ivory,[0,hi*.71,r*.746],[s*w,-.084,r*.495],.132,.039)
 }else if(k==='sabre'){
  for(const s of sides)for(let j=0;j<5;j++)vane(p,d,c,[.059*s,hi*.8,.282-j*.163],[s*(.298-.019*j),-.094,.181-j*.165],.054,.118,true)
 }else if(k==='squid')for(const s of sides)vane(p,c,a,[0,.036,-.23],[s*.42,.184,-.612],.178,.088,true)
 else if(k==='crab')for(const s of sides)for(let i=0;i<3;i++)
  p.part('crystal',a,s*(.27+.08*i),.139,-.153+.091*i,.082,.136,.069,-s*(.514+.254*i))
 else for(let j=0;j<7;j++){
  const z=r*(.647-.208*j),height=(hi+rump)*.382
  if(k==='boar'||k==='caiman'||k==='kirin'||k==='salamander'||k==='comet')
   p.part('plume',k==='boar'?d:j%2?a:gold,0,height,z,.061,(k==='kirin'?.264:.129)-.008*j,.112,0,-.619)
 }
}

export const train:Carve=(p,m)=>{
 const {kind:k,c,a,d}=m
 if(bird(m)||k==='comet'||k==='angler'){
  for(const s of sides)for(let i=0;i<3;i++){
   const fork=k==='swallow'||k==='comet'
   vane(p,i?a:c,i?d:ivory,[0,0,.053],[s*(.076+i*.093),.059+i*.032,-(fork?.429+i*.244:k==='pecker'?.682:.367)],.09,.067,true)
  }
 }else if(k==='boar')p.stroke(d,[[0,0,0,.042],[0,.031,-.199,.035],[.09,.123,-.25,.026],[.154,.084,-.188,.019],[.12,.046,-.192,.006]])
 else if(k==='caiman'||k==='salamander'||k==='pangolin'||k==='glider'||k==='sabre'||k==='kirin'){
  const thick=k==='pangolin'||k==='caiman'||k==='glider',high=k==='kirin'||k==='sabre'
  p.stroke(c,[[0,0,.149,thick?.195:.119],[0,.017,-.17,thick?.167:.086],[.103,.044,-.457,thick?.128:.063],
   [.353,high?.327:.082,-.691,.076],[.441,high?.67:.18,-.819,.002]],a,9)
 }else p.part('shield',d,0,.028,.021,.136,.241,.079,0,-1.339)
}
