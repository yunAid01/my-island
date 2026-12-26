import {hillHamletHomes} from './hill-hamlet.ts'
import type {ClubId} from './people.ts'
import type {ClubStop} from './days.ts'
const porch=(id:ClubId,yaw=0):ClubStop=>({...hillHamletHomes.find(h=>h.id===id)!.door,yaw,scene:'home',place:'언덕 집 앞',act:id==='taeyoung'?'nap':'stretch'})
export const hillClubStops:Record<ClubId,readonly ClubStop[]>={
 taeyoung:[porch('taeyoung'),{x:35,z:-119,yaw:.1,scene:'pond',place:'언덕 쉼터',act:'observe'},{x:45,z:-118,yaw:0,scene:'pond',place:'언덕 공원',act:'nap'}],
 beomjin:[porch('beomjin'),{x:4,z:-95.5,yaw:1.57,scene:'alley',place:'언덕 산책길',act:'run'},{x:5,z:-104,yaw:.3,scene:'street',place:'언덕 서쪽 공원',act:'stretch'}],
 seoyeon:[porch('seoyeon'),{x:16,z:-96,yaw:1.57,scene:'pond',place:'언덕 꽃길',act:'observe'},{x:15,z:-108,yaw:.5,scene:'sea',place:'언덕 바다 전망',act:'stretch'}]
}
