// Local game units. The two second arc stays within the close camera frame.
export const airtime=2.2
export function jumpHeight(elapsed:number){
 if(elapsed<=0||elapsed>=airtime)return 0
 return 1.75*elapsed*(airtime-elapsed)
}
