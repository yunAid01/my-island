# 배포·되돌리기 절차

배포 가능 여부와 브랜치 역할은 [AGENTS.md](../../AGENTS.md)만 따른다. 이 문서는 허용 시 실행 순서 및 복구 절차를 정한다. 비용이 불명확하거나 무료 한도가 소진되었으면 추가 CI·배포를 개시하지 않는다.

Vercel 자동 Git 배포는 vercel.json의 브랜치별 deploymentEnabled 설정으로 통합 프리뷰와 운영만 허용한다. 모델 작업·백업 브랜치에는 자동 프리뷰를 만들지 않는다. 새 결제 설정이나 서버는 추가하지 않는다.

## 배포

1. 작업 브랜치 두 곳의 검수된 변경을 통합 브랜치에 모은 뒤 정확한 SHA에서 `npm run verify:ai` 및 해당 화면·저장·동시 접속 검수를 통과시킨다.
2. 통합 브랜치에서 운영 브랜치로만 PR을 열고 해당 SHA의 CI `verify`·`tea-studio` 통과를 확인한다. 다른 모델 브랜치와 백업 브랜치를 운영에 직접 병합하지 않는다.
3. 프리뷰 주소에서 `node tools/deployed-api-check.mjs <프리뷰 HTTPS 주소>`로 세 API가 401로 응답하는지 확인한다. 단위 테스트가 통과해도 배포된 함수는 시작하지 못할 수 있다(#38 배포 후 #39로 긴급 수정).
4. 운영 브랜치에 정확히 검수한 SHA만 병합한다. Vercel 배포는 `main`의 CI와 별개로 진행되므로 CI가 실패해도 새 버전이 이미 공개됐을 수 있다.
5. `main` CI의 `Verify actual production API for this release` 단계까지 통과해야 배포 완료로 보고한다.

### 20분 안에 끝내는 순서

기다림을 겹친다. 검사를 줄이거나 결과를 보기 전에 병합하지 않는다.

1. `npm run verify:ai`가 통과하면 바로 통합 브랜치에 올린다. 약 2분.
2. 아래 셋을 동시에 돌린다. 가장 늦은 것이 약 8분을 넘지 않는 것이 목표다.
   - GitHub `verify`(규칙 + 화면 검사 여섯 부분)
   - Vercel 프리뷰 빌드(타입 + 저장·인증·구조 핵심 테스트. 전체 테스트는 GitHub가 맡고, 필요하면 `VERCEL_FULL_TEST=1`)
   - 내 컴퓨터 `node tools/check-all.mjs`(3분 45초)와 바뀐 기능의 전용 화면 검사
3. 셋 다 통과하면 프리뷰 API를 확인하고 같은 SHA를 병합한다. 운영 공개와 API 확인은 1~2분.

동시에 다른 작업의 전체 검사가 돌면 모두 느려진다. 배포 중에는 다른 세션의 전체 검사를 미룬다.

## 문제가 생겼을 때

다음 중 하나면 원인을 찾기 전에 먼저 되돌릴지 소유자에게 알린다: 입장 불가, 저장·농사·카드 API의 5xx, 인증 없는 요청이 401이 아님, 저장 데이터가 사라지거나 덮임.

1. **저장 호환성을 먼저 확인한다.** 새 버전이 저장 필드나 아이템 번호를 추가했다면 이전 버전의 `validProfile`(`server/profile-state.js`)이 새 저장 데이터를 거절할 수 있다. 이때는 되돌리지 말고 수정본을 배포한다.
2. **화면을 되돌린다.** 소유자가 Vercel 프로젝트의 Instant Rollback으로 직전 운영 배포를 선택한다. Hobby 요금제는 바로 이전 운영 배포로만 되돌릴 수 있다.
3. **확인한다.** `node tools/deployed-api-check.mjs`를 인자 없이 실행하면 운영 주소를 검사한다. 이어서 실제 입장을 확인한다.
4. **코드를 고친다.** `work/motion-studio`에서 문제 커밋을 `git revert`하거나 수정하고 재현 테스트를 추가한 뒤 위의 배포 순서를 다시 밟는다. `main`에서만 되돌리면 두 브랜치가 어긋난다.
5. **자동 배포를 다시 켠다.** 롤백하면 Vercel이 운영 도메인 자동 연결을 끈다. 이후 `main`에 병합해도 공개되지 않으므로, 수정본을 Vercel에서 Promote해 자동 연결을 복구한다. 이 상태에서도 Vercel 빌드와 운영 API 검사는 성공으로 나올 수 있으니 공개된 버전을 직접 확인한다.

되돌리기는 코드만 바꾼다. Supabase에 적용한 마이그레이션과 저장 데이터는 그대로 남는다. 마이그레이션은 이전 버전 코드도 동작하도록 추가 방식으로만 작성하고, 운영 저장 데이터를 직접 수정하지 않는다.

**저장 의상 ID 호환성:** 꾸익디자이너 의상 119–124를 구매할 수 있는 버전 이후에는 이 ID를 모르는 이전 번들로 운영 도메인을 롤백하지 않는다. 구버전 검증·정규화가 신규 소유권을 거부하거나 제거할 수 있다. 문제가 생기면 신규 ID와 서버 검증을 유지한 수정 배포에서 판매만 차단한다. 실제 구버전 세션은 새 저장을 하기 전에 새로고침하도록 안내한다.

롤백 동작의 근거: [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback). 실제 운영에서 롤백을 연습한 기록은 아직 없다.

## 소유자가 GitHub에서 켤 설정

저장소 파일로는 강제할 수 없다. [GitHub 공식 문서](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets) 기준 비공개 저장소 Rulesets는 유료 플랜에서 제공된다. 무료 플랜이라면 아래는 절차상 확인 목록이며 서버 강제 설정으로 주장하지 않는다. 유료 전환·공개 변경을 하지 않는다. 실제 이용 가능할 때만 Settings → Rules → Rulesets에서 운영 브랜치를 대상으로 설정한다.

- [ ] Require a pull request before merging (혼자 병합하므로 필수 승인 수는 0)
- [ ] Require status checks to pass: `verify`, `tea-studio`
- [ ] Block force pushes, Restrict deletions
- [ ] Bypass list는 비워 둔다. 같은 계정으로 작업하는 AI도 함께 막기 위해서다.

검수 중에는 `verify:fast`, 최종 통합 후보에는 `verify:ai` 한 번. 실제 CPU·메모리에 맞춰 순수/렌더 동시 실행을 선택한다. ship은 `--dry-run` 또는 정확한 `--approve <SHA>`만 허용하며 main 직접 푸시하지 않는다. main 검수는 성공한 같은 저장소 PR의 정확한 Git tree·필수 잡·실행 시도·작은 검수 증명을 모두 확인한 경우만 재사용한다. 누락/불일치/실패 시 전체 검수, 운영 API 검사는 독립 실행. 호스팅 실제 증명 재사용은 아직 미검증이다.