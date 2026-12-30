export type Attendance={last:number,count:number,claims:number}
export type AttendanceGift={day:number,title:string,note:string}
export const attendanceGifts:readonly AttendanceGift[]
export function validAttendance(v:unknown):v is Attendance
export function attendanceStatus(saved:Attendance|undefined,now:number):{count:number,canStamp:boolean,gifts:(AttendanceGift&{claimed:boolean,ready:boolean})[]}
export function stampAttendance(home:{attendance?:Attendance},now:number):boolean
export function claimAttendance(home:{attendance?:Attendance},index:number):AttendanceGift|false