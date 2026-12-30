import {trailExtent} from '../../world/land/scale.ts'
import type {Region} from '../../world/land/terrain.ts'

export const trailShading=(id:Region)=>`
    // The edge wanders gently by hand instead of dissolving into noise.
    float lane=texture2D(trails,p/${trailExtent.toFixed(6)}+.5).r+.022*sin(p.x*9.+2.*sin(p.y*5.))*sin(p.y*8.+sin(p.x*6.))+grain*.008;
    // Rounded, staggered paving stones edged in darker sand.
    vec2 block=mat2(.94,.342,-.342,.94)*p*vec2(1.31,1.91);
    block.x+=.5*mod(floor(block.y),2.);
    vec2 qStone=abs(fract(block)-.5)-vec2(.39,.345);
    float edge=length(max(qStone,0.))+min(max(qStone.x,qStone.y),0.);
    float grout=smoothstep(.046,.105,edge)*fade;
    float variation=fract(sin(dot(floor(block),vec2(79.1,37.3)))*5427.17);
    vec3 bricks=stone*(.92+.15*variation+.075*grain-.31*grout);
    // A plump kerb: lit on its shoulder, dark where it meets the paving.
    float aa=max(fwidth(lane),.008);
    float kerb=(1.-smoothstep(.27-aa,.27+aa,lane));
    vec3 lip=stone*mix(.8,1.13,smoothstep(.15,.22,lane))*(1.-.2*smoothstep(.235,.27,lane));
    vec3 pathInk=mix(bricks*(1.-.24*(1.-smoothstep(.27,.34,lane))),lip,kerb);
    // Mask width must not bleed over steep ledges or into the wet coast.
    float coverage=smoothstep(.15-aa,.15+aa,lane);
    float roadSlope=1.-smoothstep(.32,.72,landSlope);
    float roadDry=${id==='deep'?'1.':id==='sky'?'smoothstep(-.18,.0,landHeight)':'smoothstep(-.58,-.29,landHeight)'};
    float roadGround=roadSlope*roadDry;
    coverage*=roadGround;
    diffuseColor.rgb*=1.-.3*smoothstep(.05,.15,lane)*roadGround;
    diffuseColor.rgb=mix(diffuseColor.rgb,pathInk,coverage);
    ${id==='lava'?'ember*=1.-coverage;':''}
   `
