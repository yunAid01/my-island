// Coordinates on the new drawing after straightening the slight head tilt.
// Keep the ink centred over the curved front of the shared portrait rig.
export const faceWide=1.4
type Pen=Pick<CanvasRenderingContext2D,'setTransform'>
export function drawingSpace(pen:Pen,size:number){
 const k=size/faceWide,dx=.0032*k,dy=.00363*k
 pen.setTransform(dx,0,0,dy,size/2-558*dx,size/2-618*dy)
}
