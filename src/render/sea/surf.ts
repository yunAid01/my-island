import {Vector4} from 'three'
import {surfCycle} from '../../world/sky/surf-cycle.ts'

// Sample the time of the scene being drawn, including during an atlas visit.
export function tideUniform(time:{value:number}){
 const tide=new Vector4()
 let last=NaN
 return {get value(){
  if(last!==time.value){
   last=time.value
   const {phase,size,crest,pull}=surfCycle(last)
   tide.set(phase,size,crest,pull)
  }
  return tide
 }}
}

// Shared by the open sea and the waterline on the bridge piles.
export const surfaceLift=`
    float swell=.039*sin(dot(point,vec2(.93,.48))-time*1.83)
               +.018*sin(dot(point,vec2(-1.25,1.5))-time*2.47);
    float bend=.21*sin(point.x*1.54+.78*point.y)+.12*cos(2.4*point.y-point.x);
    float surge=.094*tide.y*cos(tide.x+depthAt*5.9+bend-.28);
    float lift=mix(surge,swell,smoothstep(.1,1.42,depthAt));
`

export const shoreFoam=`
    float foam=0.;
    if(depth<1.08){
      // Vary the arrival along the coast. Keep the fine lace out of open water.
      vec2 drift=q*vec2(12.,16.)+vec2(.69,-.41)*time;
      float roll=sin(drift.x+.71*sin(drift.y))+.54*cos(drift.y+.82*chop);
      float froth=sin(3.26*drift.y+1.6*roll)*sin(3.37*drift.x+.65*facet+chop);
      float strand=cos(2.4*drift.y-2.76*drift.x+1.7*ripple+roll);
      float beads=smoothstep(.39,.97,froth+.38*strand+.27*roll)*detail;
      float bend=.21*sin(p.x*1.54+.78*p.y)+.12*cos(2.4*p.y-p.x);
      float edge=depth+(.012*roll+.006*froth)*detail;
      float phase=tide.x+5.9*edge+bend;
      float front=.5+.5*cos(phase);
      float line=smoothstep(.956,.996,front);
      float wake=smoothstep(.52,.98,front)*smoothstep(-.9,.19,sin(phase));
      float trim=1.-smoothstep(.006,.048+.036*tide.z,edge);
      float wash=1.-smoothstep(.02,.18+.13*tide.z,edge);
      float surf=(line*(.44+.15*roll)+wake*(.1+.45*beads))
               *(1.-smoothstep(.08,.76,depth));
      float fringe=wash*(.08+.26*beads+.07*roll)*(.73+tide.w);
      foam=clamp(trim*(.52+.31*tide.z)+tide.y*(surf+fringe),0.,.94);
    }
    vec3 result=mix(c,vec3(.89,.995,.97),foam);
`
