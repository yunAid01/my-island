import * as T from 'three'
// Only in the walkable glass tunnel, not other rooms or the player's outside camera.
export function tunnelReveal(x:number,z:number){
 return (1-T.MathUtils.smoothstep(Math.abs(x),.85,1.65))*
  (1-T.MathUtils.smoothstep(z,.7,3.6))*T.MathUtils.smoothstep(z,-4.1,-1.65)
}
export function tunnelCamera(amount:number,player:T.Vector3,normalEye:T.Vector3,normalAim:T.Vector3){
 const mix=T.MathUtils.clamp(amount,0,1)
 return {fov:38+23*mix,eye:normalEye.clone().lerp(new T.Vector3(player.x*.7,2.38,player.z+4.7),mix),
  aim:normalAim.clone().lerp(new T.Vector3(player.x*.5,2.85,player.z-3.0),mix)}
}