# 배포·되돌리기 절차

배포 가능 여부는 [AGENTS.md](../AGENTS.md) 맨 위의 배포 상태를 따른다. 이 문서는 `허용`일 때의 순서와, 배포 후 문제가 생겼을 때 할 일을 정한다.

## 배포

1. `work/motion-studio`에서 `npm run verify:ai`와 해당 기능의 화면 검수를 통과시킨다.
2. `main`으로 PR을 열고 CI의 `verify`·`tea-studio` 통과를 확인한다.
3. 프리뷰 주소에서 `node tools/deployed-api-check.mjs <프리뷰 HTTPS 주소>`로 세 API가 401로 응답하는지 확인한다. 단위 테스트가 통과해도 배포된 함수는 시작하지 못할 수 있다(#38 배포 후 #39로 긴급 수정).
4. `main`에 병합한다. Vercel 배포는 `main`의 CI와 별개로 진행되므로 CI가 실패해도 새 버전이 이미 공개됐을 수 있다.
5. `main` CI의 `Verify actual production API for this release` 단계까지 통과해야 배포 완료로 보고한다.

## 문제가 생겼을 때

다음 중 하나면 원인을 찾기 전에 먼저 되돌릴지 소유자에게 알린다: 입장 불가, 저장·농사·카드 API의 5xx, 인증 없는 요청이 401이 아님, 저장 데이터가 사라지거나 덮임.

1. **저장 호환성을 먼저 확인한다.** 새 버전이 저장 필드나 아이템 번호를 추가했다면 이전 버전의 `validProfile`(`server/profile-state.js`)이 새 저장 데이터를 거절할 수 있다. 이때는 되돌리지 말고 수정본을 배포한다.
2. **화면을 되돌린다.** 소유자가 Vercel 프로젝트의 Instant Rollback으로 직전 운영 배포를 선택한다. Hobby 요금제는 바로 이전 운영 배포로만 되돌릴 수 있다.
3. **확인한다.** `node tools/deployed-api-check.mjs`를 인자 없이 실행하면 운영 주소를 검사한다. 이어서 실제 입장을 확인한다.
4. **코드를 고친다.** `work/motion-studio`에서 문제 커밋을 `git revert`하거나 수정하고 재현 테스트를 추가한 뒤 위의 배포 순서를 다시 밟는다. `main`에서만 되돌리면 두 브랜치가 어긋난다.
5. **자동 배포를 다시 켠다.** 롤백하면 Vercel이 운영 도메인 자동 연결을 끈다. 이후 `main`에 병합해도 공개되지 않으므로, 수정본을 Vercel에서 Promote해 자동 연결을 복구한다. 이 상태에서도 Vercel 빌드와 운영 API 검사는 성공으로 나올 수 있으니 공개된 버전을 직접 확인한다.

되돌리기는 코드만 바꾼다. Supabase에 적용한 마이그레이션과 저장 데이터는 그대로 남는다. 마이그레이션은 이전 버전 코드도 동작하도록 추가 방식으로만 작성하고, 운영 저장 데이터를 직접 수정하지 않는다.

롤백 동작의 근거: [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback). 실제 운영에서 롤백을 연습한 기록은 아직 없다.

## 소유자가 GitHub에서 켤 설정

저장소 파일로는 강제할 수 없다. Settings → Rules → Rulesets에서 `main`을 대상으로 설정한다.

- [ ] Require a pull request before merging (혼자 병합하므로 필수 승인 수는 0)
- [ ] Require status checks to pass: `verify`, `tea-studio`
- [ ] Block force pushes, Restrict deletions
- [ ] Bypass list는 비워 둔다. 같은 계정으로 작업하는 AI도 함께 막기 위해서다.
