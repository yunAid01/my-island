"""What the boards under the roof figures say. Invented names; each figure takes the next of its own when it is used again."""
BOARDS = {
    'cone': '아이스크림|눈송이 가게|소프트콘', 'popcorn': '팝콘 가게|고소한 팝콘|옥수수 톡톡', 'star': '별빛 상점|소원 가게|별사탕', 'gift': '선물 가게|기념품|리본 상점', 'tophat': '마술 상점|모자 가게|꼬마 마술사', 'doughnut': '도넛 가게|동글 도넛|꿀 도넛', 'cupcake': '컵케이크|생일 케이크|달콤 과자점',
    'drum': '북소리 극장|악대 집합소|둥둥 북가게', 'camera': '사진관|추억 사진|찰칵 사진', 'lolly': '막대사탕|사탕 가게|빙글 사탕', 'teacup': '찻집|홍차 정원|꽃차 다실', 'crown': '왕관 상점|임금님 식당|공주 옷장', 'book': '동화 책방|이야기 집|그림책방', 'candy': '알사탕|캔디 숍|젤리 가게', 'melon': '수박 주스|과일 얼음|시원한 수박',
    'pinwheel': '바람개비|장난감 가게|바람 놀이', 'mug': '코코아 집|따뜻한 우유|산장 찻집', 'bell': '종지기 집|방울 상점|산골 종탑', 'pretzel': '프레첼|빵 굽는 집|꽈배기 빵', 'acorn': '도토리 묵집|다람쥐 창고|도토리 상점', 'cheese': '치즈 가게|산양 치즈|치즈 퐁뒤', 'cask': '주스 창고|사과 주스|나무통 공방', 'loaf': '빵집|식빵 가게|아침 빵집', 'vane': '날씨 관측소|바람 쉼터|전망 쉼터',
    'pumpkin': '호박 수프|호박 마차|호박 농장', 'mushroom': '버섯 오두막|버섯 수프|숲속 식당', 'apple': '사과 파이|과일 가게|과수원집', 'bear': '곰 인형|꿀곰 식당|곰 쉼터', 'strawberry': '딸기 우유|딸기잼|딸기 농장', 'key': '비밀의 방|열쇠 집|보물 창고', 'blocks': '블록 놀이방|쌓기 나라|아기 놀이방', 'rabbit': '토끼 분식|토끼 매점|토끼 쉼터', 'hive': '꿀 가게|벌꿀 차|꿀벌 농장',
    'lion': '사자 매점|초원 안내소|사자 극장', 'panda': '판다 간식|대나무 찻집|판다 쉼터', 'fox': '여우 식당|여우네 피자|여우 우체국', 'duck': '오리 배|오리 매점|물가 쉼터', 'pot': '꽃집|모종 가게|정원사 집', 'beachball': '물놀이 용품|비치볼|수영 교실', 'swimring': '튜브 대여|구조 대기소|튜브 창고', 'starfish': '불가사리|바다 매점|조개 구이', 'shell': '조개 상점|탈의실|바다 기념품', 'fish': '생선 구이|물고기 식당|어묵 가게', 'boat': '배 타는 곳|돛단배|선장 식당',
    'palette': '그림 공방|물감 가게|화가의 집', 'pig': '꾸익 분식|꾸익 매점|꾸익 창고', 'burger': '햄버거|버거 다이너|감자튀김', 'guitar': '음악 감상실|기타 공방|로큰롤 홀', 'jukebox': '춤추는 다이너|음료 가게|노래 상자', 'tortoise': '거북이 가게|느림보 찻집|달리기 상점', 'windmill': '풍차 시장|풍차 빵집|풍차 방앗간'}
used = {}


def board(figure):
    """Next name for this figure; after the third it starts over."""
    n = used[figure] = used.get(figure, -1) + 1; names = BOARDS[figure].split('|'); return names[n % len(names)]
