// Paths and the circular court use different joints but the same cut stone.
// Coordinates are metres on the ground in both meshes.
export const sandstoneFinish=`
 uniform sampler2D islandGrain;
 vec3 cutStone(vec3 base,float variant,float pores){
  vec3 tint=mix(vec3(.84,.89,.94),vec3(1.06,1.01,.93),variant);
  return base*tint*(1.+.36*pores);
 }
`
