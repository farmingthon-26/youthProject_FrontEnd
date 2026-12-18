# 26청춘 프론트엔드

청년 정책을 추천해 주는 서비스 **26청춘**의 웹 프론트엔드입니다. (React + TypeScript + Vite)

- 모바일 퍼스트 화면이며, 데스크톱(`>= 1024px`)에서는 좌측 소개 패널 + 우측 모바일 프레임으로 보입니다.
- 백엔드 명세는 [`../youthProject_BackEnd/README.md`](../youthProject_BackEnd/README.md), [`docs/match_api.md`](../youthProject_BackEnd/docs/match_api.md)를 따릅니다.
- 백엔드가 꺼져 있어도 시연할 수 있도록 폴백(mock) 데이터를 제공합니다.

## 1. 실행

```bash
npm install
cp .env.example .env     # 필요 시 값 수정 (없어도 기본값으로 동작)
npm run dev              # http://localhost:5173
```

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 (HMR) |
| `npm run build` | 타입 검사(`tsc -b`) + 프로덕션 빌드 |
| `npm run lint` | Oxlint |
| `npm run preview` | 빌드 결과 미리보기 |

### 백엔드 연동

```bash
# youthProject_BackEnd
pip install -r requirements.txt
uvicorn main:app --reload   # http://localhost:8000
```

- 개발 중에는 Vite가 `/api`를 `http://localhost:8000`으로 프록시합니다 (`vite.config.ts`).
- 백엔드 CORS는 `http://localhost:5173`, `http://127.0.0.1:5173`만 허용합니다. 다른 포트를 쓰면 백엔드 `allow_origins`에 추가해야 합니다.
- API 호출이 실패하면 `entities/match`의 폴백 데이터로 자동 대체됩니다.

### 환경 변수 (`.env`)

| 이름 | 기본값 | 설명 |
|---|---|---|
| `VITE_API_BASE_URL` | (빈 값) | API 서버 주소. 비우면 같은 origin의 `/api`(Vite 프록시) 사용 |

`.env`, `.env.*`는 git에서 제외되며 `.env.example`만 커밋됩니다. `VITE_` 접두사 변수는 브라우저 번들에 노출되므로 비밀 키를 넣지 마세요.

## 2. 사용 API

| 메서드 | 경로 | 용도 |
|---|---|---|
| POST | `/api/match` | 나이·지역·현재 상태·관심 분야 기반 정책 추천 |
| GET | `/api/policies` | 정책 목록 |
| GET | `/api/policies/{policy_id}` | 정책 상세 |

`POST /api/match` 요청 예시

```json
{ "age": 24, "region": "서울", "status": "학생", "interests": ["주거"], "explain": true }
```

관심 분야(`interests`) 매핑

| 화면 분야 | API 값 |
|---|---|
| 주거 | `주거` |
| 일자리 | `일자리` |
| 교육·직업훈련 | `교육` |
| 금융·복지·문화 | `금융`, `복지문화` |
| 참여·기반 | `창업` |
| 전체 보기 | 빈 배열 (전체) |

### 응답 표시 규칙
- 월 지급(`monthly_sum`)과 1회 지급(`one_time_sum`)은 항상 분리 표시합니다.
- `confirmed`(확정)와 `potential`(추가 확인 포함 예상)을 구분합니다.
- `period_total === null`이면 "산정 불가", `includes_maximum_amounts === true`이면 "최대 약 OO원"으로 표시합니다.
- `policy.source === "test"`는 실제 정책이 아닌 테스트 데이터입니다.

## 3. 화면 흐름

```text
홈 → 관심 분야 → 나이 → 거주지
   → 혜택 미리보기 (관심 분야에 따라 분기)
        ├ 주거        : 주거 혜택 미리보기
        ├ 전체 보기   : 카드 뉴스에서 분야 선택 → 하단 버튼이 선택한 분야를 따라감
        └ 그 외 분야  : 일자리 / 교육·직업훈련 / 금융·복지·문화 / 참여·기반 미리보기
   → 추가 조건 0단계 (현재 상태)
   → 추가 조건 1단계 (분야별 질문)
        ├ 주거        : 보증금/월세 입력 → 주거 판정 → 월세 시뮬레이션
        └ 그 외 분야  : 분야별 판정 → 분야별 시뮬레이션
   → 정책 상세 → 준비 체크리스트 → 저장한 혜택
```

분야별 시뮬레이션

| 분야 | 조절 값 | 비교 기준 |
|---|---|---|
| 주거 | 월세 | 서울시 청년월세지원 주거비 기준 |
| 일자리 | 수당 받는 개월 수 | 최대 6개월 |
| 교육·직업훈련 | 지출 교육비 | 항목별 환급 상한 |
| 금융·복지·문화 | 월 납입액 | 정부 기여금 월 상한 |
| 참여·기반 | 필요 사업화 자금 | 창업 단계별 상한 |

주거 외 분야의 판정 규칙·금액은 가상 예시입니다 (`src/entities/policy/category-rules.ts`).

데스크톱 좌측 패널의 "화면 바로 보기"로 각 화면(분야별 화면 포함)에 바로 이동할 수 있습니다.

## 4. 프로젝트 구조 (FSD Lite)

```text
src/
  app/        # 앱 초기화, 전역 스타일/토큰, 화면 라우팅
  pages/      # 화면 단위 (onboarding, benefit-preview, category-conditions,
              #            housing-simulation, category-simulation, policy-detail, checklist, saved)
  widgets/    # AppShell, StepHeader
  features/   # app-flow (전역 앱 상태, 화면 전환)
  entities/   # policy, match, user-profile (모델/API/규칙)
  shared/     # 공통 UI, API 클라이언트, 유틸리티
```

의존 방향: `app → pages → widgets → features → entities → shared` (상위만 하위를 import)

## 5. 개발 규칙
- `main`에 직접 커밋하지 않고 `develop`에서 `feat/<기능명>` 브랜치를 분기합니다.
- 커밋 메시지: `feat:` / `fix:` / `style:` / `refactor:` / `chore:`