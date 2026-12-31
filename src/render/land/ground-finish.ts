import type {Region} from '../../world/land/terrain.ts'

// The bare ground of each island, drawn in the shader so it costs no triangles.
// `p` is the place in metres, `fade` goes to nothing far away and `level` on cliffs.
const drifts='float broad=lawnNoise(p*.11)*.6+lawnNoise(p*.29+4.)*.4;float fine=lawnNoise(p*1.7)*.6+lawnNoise(p*4.1+2.)*.4;'
// Round stones or pits, one in some of the cells; x is the shape, y the light side.
const dots=(size:string,low:string,high:string)=>`vec2 dg=p*${size};vec2 di=floor(dg);vec2 dh=vec2(lawnHash(di),lawnHash(di+31.));
    vec2 dv=fract(dg)-.5-.42*(dh-.5);float dr=mix(${low},${high},lawnHash(di+7.));float dd=length(dv*vec2(1.,1.12+.3*dh.x));
    float dot1=(1.-smoothstep(dr-.05,dr,dd))*step(.52,lawnHash(di+3.));float side=dot(dv,vec2(-.7,-.7))/dr;`
export const groundFinish:Partial<Record<Region,string>>={
 // Fine ash lies in the hollows, cinders on top, cooled crust shows between.
 lava:`${drifts}${dots('1.15','.07','.2')}
    vec2 cg=p*.42+.5*vec2(lawnNoise(p*.8),lawnNoise(p*.8+5.));vec2 ci=floor(cg),cf=fract(cg);float c1=9.,c2=9.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 d=o+.15+.7*vec2(lawnHash(ci+o),lawnHash(ci+o+19.))-cf;float l=dot(d,d);if(l<c1){c2=c1;c1=l;}else if(l<c2)c2=l;}
    float split=(1.-smoothstep(.015,.07,sqrt(c2)-sqrt(c1)))*smoothstep(.42,.62,broad);
    float dust=smoothstep(.42,.7,broad+.2*(fine-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.3,1.42)+.012,(1.-dust)*level*.75);
    diffuseColor.rgb*=1.+level*(.26*(fine-.5)-.42*split*fade+fade*.14*grain);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.06,.075)*(1.25+.7*side),dot1*level*fade*.85);`,
 // Wind ripples that fork, bend and die away between smooth hollows.
 desert:`${drifts}
    float bend=2.6*lawnNoise(p*.16)+1.1*lawnNoise(p*.43+8.);
    float comb=p.y*4.2+p.x*1.1+bend*3.1;float ripple=sin(comb)+.32*sin(comb*2.+1.1);
    float windy=smoothstep(.34,.66,lawnNoise(p*.085+11.)*.7+broad*.3);
    diffuseColor.rgb*=1.+level*(.11*ripple*windy*fade+.13*(broad-.5)+.1*(fine-.5)+.07*fade*grain);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.97,.88),level*smoothstep(.5,.8,broad)*.7);`,
 // Soft drifts, blue in the hollows, with single flakes that catch the light.
 ice:`${drifts}
    float drift=lawnNoise(vec2(p.x*.16+p.y*.05,p.y*.42)+.8*broad);
    float glint=step(.985,lawnHash(floor(p*9.)))*step(.35,lawnHash(floor(p*9.)+floor(tide*.7)));
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.86,.94,1.03),vec3(1.05,1.03,1.),smoothstep(.25,.75,drift)),level);
    diffuseColor.rgb*=1.+level*(.05*(fine-.5)+.035*fade*grain);
    diffuseColor.rgb+=vec3(.3,.33,.36)*glint*fade*level;`,
 // Ribbed sand of the sea floor with shell crumbs in the troughs.
 deep:`${drifts}${dots('1.4','.05','.13')}
    float comb=p.y*3.1+p.x*.7+4.*lawnNoise(p*.21);float ripple=sin(comb);
    diffuseColor.rgb*=1.+level*(.08*ripple*fade*smoothstep(.3,.6,broad)+.2*(broad-.5)+.1*(fine-.5)+.06*fade*grain);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.86,.8)*(.75+.3*side),dot1*level*fade*.5);`,
 // Powder with pits of all sizes: a lit far wall, a dark near one, a pale rim.
 moon:`${drifts}
    float pit=0.,rim=0.;
    for(int s=0;s<3;s++){float k=s==0?.23:s==1?.62:1.7;vec2 g=p*k+float(s)*7.3,gi=floor(g);vec2 h=vec2(lawnHash(gi+3.),lawnHash(gi+41.));
     vec2 v=fract(g)-.5-.36*(h-.5);float r=mix(.12,.3,lawnHash(gi+13.)),d=length(v),here=step(.5,lawnHash(gi+23.))*(s==2?fade:1.);
     pit+=here*(1.-smoothstep(r*.75,r,d))*(.55+.75*dot(v,vec2(.7,.7))/r);rim+=here*smoothstep(r*.85,r,d)*(1.-smoothstep(r,r*1.32,d));}
    diffuseColor.rgb*=1.+level*(-.34*pit+.2*rim+.26*(broad-.5)+.16*(fine-.5)+.1*fade*grain);`
}
