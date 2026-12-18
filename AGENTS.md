# AGENTS.md — 26청춘 프론트엔드

이 저장소에서 작업하는 사람과 AI 에이전트를 위한 규칙입니다. 실행 방법과 화면 흐름은 [`README.md`](README.md)를 참고하세요.

## 1. 작업 범위
- 이 저장소는 **프론트엔드 전용**입니다. 백엔드(`youthProject_BackEnd`)는 별도 저장소이며, API 명세 확인 용도로만 참조하고 이 저장소에서 수정하지 않습니다.
- 모바일 퍼스트 웹입니다. 데스크톱(`>= 1024px`)에서는 좌측 소개 패널과 "화면 바로 보기", 우측 모바일 프레임(상태바·홈 인디케이터 없음)으로 렌더링합니다.
- 비밀 값(API 키 등)은 코드·문서·커밋에 넣지 않습니다. 환경 변수는 `.env`에 두고(`git` 제외), 형식은 `.env.example`에만 적습니다. `VITE_` 변수는 브라우저에 노출됩니다.

## 2. 아키텍처 규칙 (FSD Lite)

```text
src/
├── app/        # 앱 초기화, 전역 스타일/토큰, Provider, 화면 라우팅
├── pages/      # 화면 단위 조합
├── widgets/    # 복합 UI 블록 (AppShell, StepHeader)
├── features/   # 사용자 인터랙션 단위 기능 (app-flow: 전역 상태·화면 전환)
├── entities/   # 도메인 모델/API/비즈니스 규칙 (policy, match, user-profile)
└── shared/     # 도메인 비의존 공통 UI, API 클라이언트, 유틸리티
```

- 상위 레이어만 하위 레이어를 import합니다: `app -> pages -> widgets -> features -> entities -> shared`
- 같은 레이어 간 직접 참조는 피하고 상위 레이어에서 조합합니다. (페이지끼리 CSS 모듈을 공유하지 않습니다.)
- 각 슬라이스는 `index.ts`로 공개 API만 export합니다.

## 3. 화면 흐름 규칙
- 순서: `홈 → 관심 분야 → 나이 → 거주지 → 혜택 미리보기 → 추가 조건 0단계(현재 상태) → 추가 조건 1단계 → 판정 → 시뮬레이션 → 정책 상세 → 체크리스트`
- 미리보기와 판정/시뮬레이션은 관심 분야(`interests`)에 따라 분기합니다.
  - 주거: `preview-housing`, `condition-step-2`, `housing-result`, `rent-simulation`
  - 일자리·교육·금융·창업: `preview-category`, `category-result`, `category-simulation` (현재 분야는 `activeConditionCategory`)
  - 전체 보기: 카드 뉴스에서 고른 분야로 이어지며 하단 버튼이 선택을 따라갑니다.
- 화면을 추가하면 `features/app-flow/model.ts`의 `ScreenId`와 `SCREEN_CATALOG`, `app/App.tsx`의 라우터를 함께 갱신합니다.
- 주거 외 분야의 판정 규칙·금액은 가상 예시이며 `entities/policy/category-rules.ts`에 모읍니다.

## 4. 백엔드 API 연동 규칙
- 기본 프록시: Vite `/api` -> `http://localhost:8000` (`VITE_API_BASE_URL`이 있으면 우선)
- 엔드포인트: `POST /api/match`, `GET /api/policies`, `GET /api/policies/{policy_id}`
- 응답 표시 규칙 (백엔드 `docs/match_api.md` 준수):
  - 월 지급(`monthly_sum`)과 1회 지급(`one_time_sum`)은 항상 분리 표시
  - `confirmed`(확정)와 `potential`(추가 확인 포함 예상)을 구분 표시
  - `period_total === null`이면 "산정 불가", `includes_maximum_amounts === true`이면 "최대 약 OO원"
  - `source === "test"` 정책은 테스트 데이터로 취급
- 백엔드가 꺼져 있어도 시연되도록 폴백(mock) 데이터를 유지합니다.

## 5. 검증
- 커밋 전에 `npm run lint`와 `npm run build`가 모두 통과해야 합니다.

## 6. Git & 커밋 컨벤션
- `main`에 직접 커밋·푸시하지 않습니다.
- `develop`에서 `feat/<기능명>` 브랜치를 분기해 작업하고, 완료 후 `develop`에 병합합니다.
- 커밋은 하나의 목적만 담습니다(아토믹 커밋).
- 메시지 형식: `feat:` / `fix:` / `style:` / `refactor:` / `chore:`