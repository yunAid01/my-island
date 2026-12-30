export const peaks=[[-1,-1,5.7,2.9],[7,-5,3.1,4.7],[-8,4,2.9,1.6],[7,5,3,1.2],[-9,-6,2.3,3.8]] as const
export function rim(a:number,s:number){
 return 1+.075*Math.sin(3*a+s)+.055*Math.sin(7*a-s*.8)+.036*Math.cos(13*a+s)+.018*Math.sin(27*a)
}
