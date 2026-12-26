// Everything traced from the drawing keeps the drawing's own pixels. One
// place turns them into metres on the head and into the face texture.
export const middle=465,level=910,unit=623,spread=1.2
export const across=(x:number)=>(x-middle)/unit*spread
export const up=(y:number)=>(level-y)/unit
type Pen=Pick<CanvasRenderingContext2D,'setTransform'>
export const faceWide=1.4
export function drawingSpace(pen:Pen,size:number){
 const k=size/faceWide/unit
 pen.setTransform(k*spread,0,0,k,size/2-middle*k*spread,size/2-level*k)
}
// Clockwise from the parting: the line of the hair on the face, then the
// outside of the hair, as the drawing has them, a little longer at the ends.
export const hairLines=[
 [438,732,455,483],[482,697,540,478],[556,688,640,505],[622,722,740,570],[654,800,820,655],[672,890,880,770],
 [700,990,903,880],[736,1060,893,1010],[735,1120,882,1170],[690,1180,900,1292],[625,1215,785,1345],[520,1235,640,1335],
 [400,1235,400,1335],[310,1215,310,1343],[235,1130,200,1360],[205,1060,116,1312],[194,1000,146,1150],[202,945,120,960],
 [258,880,105,860],[290,792,130,745],[332,728,210,625],[385,705,315,568],[418,712,390,508]
] as const
