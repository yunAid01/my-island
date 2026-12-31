import type {Animal,LateAnimal} from '../people/animal-crew.ts'
import type {TownKey} from '../../world/plaza/new-town.ts'
import {saunaTales} from '../bathhouse/desk.ts'
import {gardenTales} from '../../world/plaza/plaza-gardens.ts'
import {studioTalk} from '../../world/photos/studio.ts'
// Who minds each late building, and what they say when you come in.
export const keepers:readonly {key:TownKey,animal:Animal|LateAnimal,hello:readonly string[]}[]=[
 {key:'exchange',animal:'owl',hello:['어서 와! 숫자는 내가 두 번씩 세 뒀어.','생생전자가 오르면 내 깃털도 서더라.','쌀 때 사서 비쌀 때 파는 거야. 말은 쉽지!']},
 {key:'pets',animal:'rabbit',hello:['어서 와! 오늘은 누구 옷을 고를까?','털이 눌리지 않게 넉넉히 재단했어.','꼬리 구멍은 꼭 두 번씩 확인해!']},
 {key:'mineshop',animal:'badger',hello:['왔구나! 헬멧은 챙겼어?','땅속은 겨울에도 따뜻해.','좋은 곡괭이는 소리부터 달라.']},
 {key:'aquarium',animal:'otter',hello:['어서 와! 오늘은 누굴 데려왔어?','물고기 이름은 내가 다 외웠어. 아마도!','고래상어는 밥때를 나보다 잘 알아.']},
 {key:'garden',animal:'fawn',hello:gardenTales},{key:'sauna',animal:'capybara',hello:saunaTales},
 {key:'insectarium',animal:'frog',hello:['어서 와! 곤충 친구들 보러 왔구나.','살금살금 걸어 줘. 나비가 자고 있거든.','새 곤충을 잡으면 나한테 데려와!']},
 {key:'studio',animal:'redpanda',hello:studioTalk},
 {key:'hammers',animal:'mole',hello:[]}
]
