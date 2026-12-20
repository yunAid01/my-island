# 꾸익 섬 프로필 저장 설정

플레이어는 기존 입장 암호와 온라인 캐릭터 선택만 사용합니다. SQL 실행과 별도 키 입력은 운영자만 한 번 진행합니다. 입장 암호를 아는 사람은 두 캐릭터 모두 선택할 수 있습니다.

## 운영자 설정

1. 게임과 연결된 Supabase 프로젝트에서 [저장용 마이그레이션](../supabase/migrations/202612200001_island_profiles.sql)을 적용한 뒤 [공동 텃밭 마이그레이션](../supabase/migrations/202612200002_shared_garden.sql)을 적용합니다.
2. 아래 쿼리를 Supabase SQL Editor에서 먼저 `preview`로 실행합니다. 결과의 `access_key`를 비공개 상태에서 Vercel 환경 변수에 복사합니다. 테이블에는 키의 지문만 남습니다. 같은 환경에 다시 실행하면 기존 키를 교체하지 않고 중복 오류로 중단됩니다.
3. 프리뷰에서 두 기기의 이어하기를 검증한 뒤 쿼리의 `'preview'`를 `'production'`으로 바꿔 새 키를 발급합니다. 환경별로 키를 분리하고 각 환경에 변수를 설정한 뒤 다시 배포합니다.

| Supabase scope | Vercel 환경 | 서버 변수 |
| --- | --- | --- |
| preview | Preview | `ISLAND_SAVE_PREVIEW_KEY` |
| production | Production | `ISLAND_SAVE_KEY` |

```sql
with generated as materialized (
  select encode(sha256(convert_to(
    gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8'
  )), 'hex') as access_key
), registered as (
  insert into island_private.save_keys(scope, fingerprint)
  select 'preview', sha256(convert_to(access_key, 'UTF8')) from generated
  returning scope
)
select scope, access_key from registered cross join generated;
```

키는 Vercel의 해당 환경에만 민감한 서버 변수로 보관합니다. 저장 전용 키와 입장 암호는 서로 다릅니다. 키를 클라이언트 코드, 채팅, 로그, 스크린샷 또는 저장소에 남기지 마세요. Supabase 관리자 키는 필요하지 않습니다.

## 저장 범위

네 칸의 텃밭은 둘이 공유합니다. 같은 칸을 동시에 수확하면 서버가 먼저 확정한 한 명에게만 수확물과 마일이 들어갑니다. 수확과 함께 작물별 누적 수량을 기록하며, 응답이 끊기면 다시 연결할 때 개인 기록에 아직 반영하지 않은 수량만 지급합니다. 같은 칸의 작업을 이어서 할 수 있고 재배 시간은 서버 시각을 기준으로 합니다. 캐릭터마다 가방, 도감, 마일, 집, 장비, 주민 의상, 선물과 최근 야외 위치가 따로 남습니다. 이동 중이거나 집 안이라면 마지막으로 안전하게 서 있던 곳이 기준입니다. 서버에 해당 기록이 없을 때 기존 브라우저의 데이터를 복사하며, 이후에는 서버 기록이 우선입니다. 첫 접속은 지금까지 플레이한 브라우저로 진행합니다.

## 검증

- 같은 캐릭터로 다른 기기에서 접속해 먼저 저장한 기록을 확인합니다. 다른 캐릭터와 운영·프리뷰 사이에서는 기록이 분리되어야 합니다.
- 두 기기에서 같은 버전을 수정하면 먼저 저장한 요청만 성공합니다. 이전 버전으로 저장 시 HTTP 409가 반환됩니다.
- 윤꾸익이 첫 밭에 당근을 심고 박꾸익이 물을 줍니다. 두 화면의 작물, 성장 단계와 남은 시간을 비교한 후 윤꾸익이 수확합니다. 박꾸익의 밭이 비고 윤꾸익의 가방에만 당근이 늘어나는지 확인합니다. 다른 기기에서 다시 들어와도 수량은 한 번만 늘어납니다.
- 온라인 입장 시 해당 환경의 키가 설정되어 있어야 저장용 토큰이 발급됩니다. 24시간이 지나거나 입장 암호를 바꾼 경우 다시 입장합니다. 입장 암호를 바꿔도 저장된 기록은 유지됩니다.
