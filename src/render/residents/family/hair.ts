import * as T from 'three'; import {roundPosterior} from '../../people/posterior-head.ts'
import {skullPower,skullRows} from '../../people/folk-rig.ts'
import {onHead,type Sheet} from './ink.ts'

const columns=128
// Half width and depth of the bare skull at a height.
export function skullAt(y:number){
 const j=Math.max(1,skullRows.findIndex(r=>r[0]>=y)),b=skullRows[j]??skullRows.at(-1)!,a=skullRows[j-1]!,k=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
 return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k] as const
}
// Hair as one shell on the skull. In front its edge is the traced line of the
// drawing; `rest` goes on round the ears and nape as [degrees, height].
export function hairShell(sheet:Sheet,fringe:readonly (readonly [number,number])[],rest:readonly (readonly [number,number])[],thick=.085,crown=.09,part?:number){
 const edge=[...fringe.map(([px,py])=>{
  const [x,y]=onHead(sheet,px,py),s=T.MathUtils.clamp(Math.abs(x)/skullAt(y)[0],0,.995)
  return [Math.sign(x)*Math.asin(s**(1/skullPower)),y] as const
 }),...rest.map(([a,y])=>[a*Math.PI/180,y] as const)].sort((a,b)=>a[0]-b[0])
 const first=edge[0]!,wrap=[...edge,[first[0]+Math.PI*2,first[1]] as const],bend=(n:number)=>Math.sign(n)*Math.abs(n)**skullPower
 const height=(a:number)=>{const v=a<first[0]?a+Math.PI*2:a,j=Math.max(1,wrap.findIndex(p=>p[0]>=v)),p=wrap[j-1]!,q=wrap[j]!;return p[1]+(q[1]-p[1])*(v-p[0])/(q[0]-p[0]||1)}
 const rows=[[0,.97],[0,1+thick*.55],[.05,1+thick],[.16,1+thick*1.15],[.32,1+thick*1.2],[.5,1+thick*1.2],[.66,1+thick*1.25],[.8,1+thick*1.4],[.9,1+thick*1.7],[.96,1+thick*2],[1,.4]] as const
 const spots:number[]=[],index:number[]=[],uv:number[]=[]
 for(const [j,[k,out]] of rows.entries())for(let i=0;i<columns;i++){
  const a=i/columns*Math.PI*2-Math.PI,low=height(a),y=low+(.566-low)*k,[w,d]=skullAt(y)
  const locks=.011*Math.sin(12*a+3*k+sheet.head[0])*(1-k)
  // Curve each lock into a shallow side part without moving the traced hem.
  const delta=a-(part??0),front=Math.max(0,Math.cos(a)),crest=Math.sin(Math.PI*k)
  const flutes=part===undefined?0:Math.sin(16*delta+4.5*k)*.012+Math.sin(8*delta+2*k)*.013
  const split=part===undefined?0:Math.exp(-48*(delta+.22*k)**2)
  const lift=part===undefined?0:crest*(.058+.028*Math.sin(3*delta)-.068*split)*front
  const radius=out+locks+crest*(flutes-.052*split)+lift*.58
  const x=w*radius*bend(Math.sin(a)),z=d*radius*bend(Math.cos(a)),h=y+crown*k*k*k+lift
  spots.push(x,h,z)
  uv.push(.5+x*.52,.5+h*.6+z*.14)
  if(j){const l=(j-1)*columns+i,r=(j-1)*columns+(i+1)%columns;index.push(l,r,l+columns,r,r+columns,l+columns)}
 }
 const tip=spots.length/3,start=tip-columns
 spots.push(0,.566+crown+.002,0);uv.push(.5,.5+(.568+crown)*.6)
 for(let i=0;i<columns;i++)index.push(start+i,start+(i+1)%columns,tip)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(spots,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);roundPosterior(g)
 return g
}
