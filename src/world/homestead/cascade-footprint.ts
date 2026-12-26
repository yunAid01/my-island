// Ground-space cross sections of the rendered cascade and its rocky banks,
// measured with a top-down ray against the water and bank meshes each metre.
// Keep construction/planting reservation separate from the walking footprint.
const rows=[
 [-8.5,-7],[-9.5,-6.5],[-10,-6],[-10,6],[-10,7],[-10,11],[-10,12.5],
 [-11.5,12.5],[-12,12.5],[-12,11.5],[-11,10],[-13.5,10],[-14.5,10.5],
 [-15,10.5],[-15,16],[-15,17.5],[-14,17.5],[-10.5,17.5],[-10,17.5],
 [-10,15.5],[-10.5,14.5],[-17,13.5],[-18,10],[-18.5,10],[-18.5,9.5],
 [-18.5,15.5],[-18.5,18],[-18.5,18],[-17.5,18],[2,18.5],[4,18.5],[6,18.5],[8,18.5]
] as const
const north=-95,clearance=.65
export function cascadeBlocked(x:number,z:number){
 const i=z-north
 if(i<-.65||i>rows.length-1+.65)return false
 const a=rows[Math.max(0,Math.floor(i))]??rows.at(-1)!,b=rows[Math.min(rows.length-1,Math.ceil(i))]??rows[0]!
 return x>Math.min(a[0],b[0])-clearance&&x<Math.max(a[1],b[1])+clearance
}
