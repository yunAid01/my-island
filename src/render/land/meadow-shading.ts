export const softNoise=`
   float lawnHash(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
   float lawnNoise(vec2 x){
    vec2 i=floor(x),f=fract(x),u=f*f*(3.-2.*f);
    return mix(mix(lawnHash(i),lawnHash(i+vec2(1,0)),u.x),mix(lawnHash(i+vec2(0,1)),lawnHash(i+vec2(1,1)),u.x),u.y);
   }
  `

export const lawnNoise='uniform sampler2D islandGrain;'+softNoise

export const lawnShading=(shore:string)=>`
    // Lawn, not tiles: broad meadow patches shift the hue, clumps darken,
    // and fine blade streaks run with the prevailing wind. Grass only, so
    // the beach and the cliff strata below keep their own shading.
    float lawn=smoothstep(-.12,.12,landHeight)*(1.-smoothstep(.1,.3,landSlope));
    // Seen from above, marks on a cliff would be drawn out into long streaks.
    float rock=smoothstep(.2,.48,landSlope)*smoothstep(-.35,.1,landHeight);
    float meadow=lawnNoise(p*.31)*.65+lawnNoise(p*.77+7.3)*.35;
    float clump=texture2D(islandGrain,p*.24).g;
    vec2 w=mat2(.87,.5,-.5,.87)*p;
    float blades=texture2D(islandGrain,w*.48).b-.5;
    float sheen=fade*fade;
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.9,1.1),vec3(1.19,1.07,.75),meadow),lawn);
    diffuseColor.rgb*=1.+lawn*(-.14*smoothstep(.48,.73,clump)+.34*blades*sheen)+(1.-lawn)*(1.-rock)*fade*(${shore});
    diffuseColor.rgb*=1.+.036*fade*sin(.72*p.x+sin(p.y))*cos(.95*p.y)+.03*lawn*grain*sheen;
    // A quiet printed lawn: pairs of small leaves, each turned its own way.
    // They thin out in drifts and melt into the green before they can shimmer.
    vec2 lc=p*6.6;lc.x+=.5*mod(floor(lc.y),2.);
    vec2 li=floor(lc);
    float ls=lawnHash(li),la=6.283*lawnHash(li+17.);
    vec2 lp=fract(lc)-.5-.2*(vec2(lawnHash(li+5.),lawnHash(li+9.))-.5);
    lp=mat2(cos(la),sin(la),-sin(la),cos(la))*lp;
    lp.x=abs(lp.x)-.13;lp.y-=.75*lp.x;
    float leaf=1.-smoothstep(.0,.035,length(lp*vec2(1.,1.75))-.15*(.75+.5*ls));
    float near=1.-smoothstep(.012,.06,length(fwidth(p)));
    float drift=smoothstep(.26,.61,meadow);
    diffuseColor.rgb*=1.+lawn*near*leaf*drift*mix(-.2,.2,step(.42,ls))*vec3(.8,1.,.55);
   `
