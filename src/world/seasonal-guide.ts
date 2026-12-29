import {islandCalendar} from './life-calendar.js'

type Guide={title:string,place:string,activity:string}
// All entries describe existing play, not limited-time rewards or new spawns.
// The rotating invitation is optional; each activity remains available according
// to its existing rules, and no extra state is saved or reset at month boundaries.
const guides:readonly Guide[]=[
 {title:'새해 별빛 산책',place:'꾸익섬 야외',activity:'새해에 바라는 것을 생각하며 산책해요. 별똥별 소식이 있는 밤에는 달력에서 소원을 빌어요.'},
 {title:'마음을 전하는 편지',place:'우체통',activity:'함께한 사람에게 짧은 안부나 고마웠던 일을 편지로 전해 보아요.'},
 {title:'첫 모종 심기',place:'내 텃밭',activity:'빈 땅을 갈고 씨앗을 심어 새로운 봄을 준비해요. 물을 주며 자라는 모습을 지켜봐요.'},
 {title:'꽃길 나들이',place:'꾸익섬 자연 산책로',activity:'꽃과 나무 사이를 천천히 거닐며 주민들에게 인사해요. 산책 중 채집할 자연물도 찾아보아요.'},
 {title:'복슬이와 피크닉',place:'꾸익섬 광장',activity:'복슬이와 함께 섬을 산책하고 나란히 쉬어 가요. 반려동물의 새 모습을 발견해 보세요.'},
 {title:'푸른 바다 낚시',place:'리스항구와 바닷가',activity:'낚싯대와 미끼를 챙겨 물고기를 낚고, 잡은 물고기는 도감에서 확인해요.'},
 {title:'한여름 물놀이',place:'꾸익섬 워터파크',activity:'수영장에 놀러 가서 물놀이를 즐겨요. 보트가 있다면 바다도 둘러볼 수 있어요.'},
 {title:'꾸버랜드 여름 나들이',place:'꾸버랜드',activity:'유람선을 타고 꾸버랜드로 가서 마음에 드는 놀이기구를 즐겨요. 함께 왔다면 즐거운 장면도 남겨 보세요.'},
 {title:'텃밭 수확의 달',place:'내 텃밭과 과수원',activity:'잘 익은 작물과 과일을 거두고 다음에 키울 씨앗을 골라 보아요.'},
 {title:'달빛 모험의 밤',place:'꾸버랜드 귀신의 집',activity:'친구와 함께라면 귀신의 집에 놀러 가요. 무서운 날엔 따뜻한 섬 산책만 해도 괜찮아요.'},
 {title:'따뜻한 함께 식사',place:'바비큐장',activity:'바비큐장에 들러 음식을 만들고 맛봐요. 잡은 물고기로 한 끼를 준비해도 좋아요.'},
 {title:'한 해의 작은 추억',place:'꾸익섬과 우체통',activity:'겨울 섬을 산책하고 올해의 가장 즐거웠던 순간을 편지에 담아 전해요.'}
]
export function monthlyGuide(now:number){
 const cal=islandCalendar(now)
 if(!cal)return undefined
 return {...guides[cal.month-1]!,year:cal.year,month:cal.month}
}
