import {spanFor} from '../../world/land/scale.ts'

// Lava that runs downhill. `lv` is the place from the crater in terrain units,
// `flow` how deep inside the melt a pixel lies. Crust plates ride the current,
// the cracks between them glow, and a surge of heat runs down every few seconds.
export const moltenShading=`
    if(flow>-.16){
     float far=length(lv)*${spanFor('lava').toFixed(4)},lake=step(0.,vent);
     float across=sin(atan(lv.y,lv.x)*3.+.37*sin(landHeight*1.7))*far*.333;
     vec2 rides=vec2(across*.8+3.,far*.5-tide*.8);
     vec2 churn=p*.34+.5*vec2(sin(tide*.21+p.y*.12),cos(tide*.17+p.x*.12))+vec2(0.,tide*.05);
     vec2 m=mix(rides,churn,lake)+.22*(vec2(lawnNoise(p*.9),lawnNoise(p*.9+9.))-.5);
     vec2 cell=floor(m),part=fract(m);
     float one=9.,two=9.,tone=0.;
     for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 o=vec2(float(i),float(j)),h=vec2(lawnHash(cell+o),lawnHash(cell+o+37.));
      vec2 d=o+.5+.38*sin(tide*.35+6.283*h)-part;
      float l=dot(d,d);
      if(l<one){two=one;one=l;tone=h.x;}else if(l<two)two=l;
     }
     float crackle=sqrt(two)-sqrt(one);
     float surge=.5+.5*sin(far*.16-tide*1.1+2.*lawnNoise(vec2(far*.05,1.)));
     float cooling=mix(.35+.4*smoothstep(15.,85.,far),.3,lake)-.22*surge;
     // Plates are thin and red in the fast middle, thick and dark by the banks.
     float edge=1.-smoothstep(.02,.16,flow);
     float gap=mix(.46,.06,clamp(cooling+.5*(tone-.5)+.45*edge,0.,1.));
     float crust=smoothstep(gap,gap+.11,crackle);
     float veins=1.-smoothstep(.0,.2,crackle);
     float streak=lawnNoise(mix(vec2(across*1.9,far*.3-tide*.48),p*.6-tide*.1,lake));
     vec3 molten=mix(vec3(1.,.15,.012),vec3(1.,.5,.06),smoothstep(.25,.8,streak*.8+.35*surge));
     molten=mix(molten,vec3(1.,.72,.22),veins*(.35+.5*surge)*(1.-.6*edge));
     vec3 shell=mix(vec3(.11,.028,.025),vec3(.045,.022,.03),tone)*(.7+.7*streak);
     diffuseColor.rgb*=1.-.55*bank;
     diffuseColor.rgb=mix(diffuseColor.rgb,mix(molten*.35,shell,crust),heat);
     ember=heat*(molten*.85*(1.-crust)+vec3(.2,.018,.0)*crust*(.2+.5*surge)*(1.-smoothstep(gap,gap+.4,crackle)))+vec3(.75,.1,.01)*bank*bank*(.3+.3*surge);
    }
`
