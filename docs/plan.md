# zipbox 설계서 (v1)

- 상태: Codex 설계 리뷰 반영 완료, 라이트 버전(0장) 구현 대기
- 작성일: 2026-12-29

## 0. 라이트 버전 (1차 목표)

**가장 빨리 결제까지 되는 쇼핑몰을 먼저 완성한다.** 이번 구현 범위는 이 장이 전부이며, 1장부터는 이후 기능을 추가할 때 쓰는 확장 설계다. 내용이 다르면 이 장을 우선한다.

### 만드는 것

- 상품 목록, 상품 상세(중량 옵션), 장바구니, 주문서
- 토스페이먼츠 테스트 결제, 결제 성공·실패 화면
- 모바일 우선 반응형 화면

### 나중으로 미루는 것

로그인, DB, 재고, 서버에 저장하는 주문 내역, 정리 작업, AWS 배포, 카카오페이

### 구조

프로젝트 하나로 유지하고 workspaces로 나누지 않는다.

```text
src/       React 화면
server/    Hono API (결제 승인 1개)
shared/    상품 데이터, 금액 계산, 입력 검증 (화면과 서버가 함께 사용)
```

- 추가 라이브러리: React Router, Tailwind CSS, Zustand, Hono, Zod, 토스 SDK, Vitest
- 상품은 코드 안의 고정 데이터로 둔다.
- 개발 중에는 Vite 프록시로 `/api`를 Hono 서버에 연결한다.
- DB가 없으므로 배포할 때도 VPC, RDS, NAT가 필요 없다. S3 + CloudFront + Lambda 하나로 올릴 수 있다.

### 디자인 기준 (확정)

화면을 만들 때 `design/mockups/`의 시안을 기준으로 삼는다. 디자인 스킬의 조언이 시안과 다르면 시안을 따른다.

- 시안: `pc-main.html`, `mobile-main.html`, `mobile-detail.html`, `mobile-order.html` (같은 폴더의 사진을 사용)
- 로고: `design/logo-symbol.svg` 집 심볼 + `zipbox` 글자(Outfit 600). 어두운 배경에서는 흰색
- 색: 짙은 초록 `#1c4633`, 옅은 초록 배경 `#f1f5f0`, 본문 `#1d2a23`, 보조 글자 `#5a675f`, 선 `#c3d0c6`, 바탕 흰색, 포커스 `#e8a23c`
- 글꼴: 제목 Noto Serif KR 400, 본문 Pretendard(시안에는 Noto Sans KR로 대신함)
- 모양: 모서리 4px, 그림자 없음, 사진과 여백 중심
- 상품에는 산지, 수확일, 100g당 가격을 항상 함께 표시한다.
- 장바구니, 전체 상품 목록, PC 상세·주문서, 결제 성공·실패 화면은 시안이 없으므로 같은 기준으로 만든다.
- 산지, 수확일, 가격, 당도는 예시다. 보관법과 먹는 법 문구는 공개 전에 확인한다.
- 당근 사진에는 순무가 함께 있어 당근만 있는 사진으로 바꾼다.

### 결제 흐름

1. 화면이 `orderId`를 만들고 주문 품목을 `sessionStorage`에 저장한 뒤 토스 결제창을 연다.
2. 성공 화면이 `POST /api/payments/confirm`에 `paymentKey`, `orderId`, `amount`, 품목(옵션 ID, 수량)을 보낸다.
3. 서버가 수량(1~99 정수, 중복 옵션 합산)을 검증하고 **자신의 상품 데이터로 금액을 다시 계산한다.** 다르면 승인하지 않는다.
4. 서버가 `orderId`로 만든 고정 `Idempotency-Key`를 붙여 토스에 승인을 요청하고, 응답 금액과 상태가 `DONE`인지 확인한다.
5. 성공하면 완료 화면을 보여주고 장바구니를 비운다. 시간 초과처럼 결과가 불명확하면 실패로 표시하지 않고, 같은 요청으로 "다시 확인"하게 한다.

### 안전장치

- 토스 키가 `test_`로 시작하지 않으면 서버 시작과 화면 빌드를 실패시킨다.
- 시크릿 키는 서버 환경 변수에만 두고 커밋하지 않는다.
- 결제 화면에 테스트 결제 안내를 표시한다.

### 한계

주문이 서버에 남지 않으므로 결제 기록은 토스 응답으로만 확인한다. 실제 판매에는 쓸 수 없고, 테스트 결제에서만 허용하는 단순화다.

### 완료 기준

- 빌드, 린트, 테스트 통과
- 테스트: 금액 계산, 수량 검증, 금액 조작 거절, 토스 승인 성공·거절·시간 초과, 라이브 키 거절
- 상품 → 장바구니 → 주문서 → 토스 테스트 결제 → 완료 화면을 브라우저에서 확인

## 1. 목표와 범위

농산물을 판매하는 반응형 쇼핑몰. 개인 포트폴리오이며 Vercel이 아닌 AWS에 직접 배포한다.
**실제 돈은 개발 중을 포함해 어떤 경우에도 오가지 않아야 한다.**

### 확장 버전

- 상품 목록(카테고리, 정렬), 상품 상세(중량 옵션, 원산지)
- 구글 로그인
- 장바구니, 주문서, 주문 내역
- 토스페이먼츠 테스트 결제와 장애 복구
- AWS 배포

### 후속 단계

- 이메일 회원가입, 카카오 로그인
- 카카오페이(미출금이 공식 확인된 경우에만)
- 웹뷰 앱

### 제외

- 결제 취소와 자동 취소, 관리자 화면, 실제 배송, 쿠폰, 리뷰, 가상계좌
- 계정 통합(같은 사람이 구글과 카카오로 가입하면 별도 회원)

### 가정

- 배송비는 무료로 고정한다.
- 장바구니는 브라우저에만 저장하며 기기 간 동기화는 하지 않는다.

## 2. 기술 구성

| 영역 | 선택 | 이유 |
|---|---|---|
| 화면 | Vite, React 19, TypeScript, React Router | 이미 생성한 프로젝트 유지 |
| 스타일 | Tailwind CSS | 반응형 작업이 빠름 |
| 서버 데이터 | TanStack Query | 캐시와 로딩 상태 관리 |
| 장바구니 | Zustand + localStorage | 작은 전역 상태에 적합 |
| API | Hono, Zod | 로컬 Node와 Lambda에서 같은 코드 실행 |
| DB | MySQL 8, Drizzle ORM | 익숙한 DB, 타입 안전한 쿼리 |
| 로그인 | Cognito User Pool | 비밀번호를 직접 다루지 않음 |
| 인프라 코드 | AWS CDK(TypeScript) | 생성과 삭제를 반복할 수 있음 |
| 테스트 | Vitest, Playwright | 단위·통합 테스트, 주요 화면 흐름 |

최신 기능은 두 가지만 쓴다: 목록→상세 이미지 전환(View Transitions), 장바구니와 주문 화면의 React 19 폼 액션.

### 폴더 구조 (npm workspaces)

```text
apps/web          기존 Vite 앱을 이동
apps/api          Hono 앱, DB 스키마, 결제 어댑터, 정리 작업
packages/shared   Zod 스키마와 API 타입
infra             AWS CDK, 시연 환경 시작·종료 스크립트
docs              설계 문서
```

## 3. 배포 구조

```text
브라우저 → CloudFront ─┬─ /*      → S3 (비공개 버킷, OAC)
                       └─ /api/*  → API Gateway HTTP API → Lambda(api) → RDS MySQL
Cognito ── 로그인, 토큰 발급 / API Gateway JWT authorizer가 토큰 검증
EventBridge(1분) → Lambda(reconcile) → 결과가 불명확한 결제 정리
```

- 화면과 API를 같은 도메인으로 제공해 CORS 설정을 없앤다.
- **`/api/*`는 전체에 `CachingDisabled`를 적용한다.** 회원별 응답이 공유 캐시에 남지 않게 하기 위해서다.
- CloudFront는 기본적으로 GET 요청의 `Authorization` 헤더를 제거하므로, 원본 요청 정책으로 API Gateway까지 전달한다. API도 회원별 응답에 `Cache-Control: no-store`를 붙인다.
- SPA 새로고침 대응은 `/*`에만 적용한다. API의 404가 `index.html`로 바뀌면 안 된다.
- RDS는 비공개 서브넷에 두고 Lambda 보안 그룹만 허용한다. 비밀 값은 SSM Parameter Store(SecureString)에 둔다.
- Lambda 동시 실행 수와 DB 연결 수를 제한해 작은 RDS의 연결 고갈을 막는다.

### 비용 관리

비공개 RDS에 접속하는 Lambda가 토스 API를 호출하려면 NAT가 필요하다. 관리형 NAT Gateway 대신 소형 EC2 NAT 인스턴스를 제안하며, 배포 단계에서 실제 요금을 비교해 확정한다.

시연 환경은 사람이 콘솔에서 하나씩 끄지 않고 스크립트로 관리한다.

| 명령 | 동작 |
|---|---|
| `demo:up` | CDK로 환경 생성, 마이그레이션, 시드 데이터 입력, 상태 확인 |
| `demo:down` | 새 주문 차단 → 미확정 주문(`CONFIRMING`, `REVIEW`) 검사 → 있으면 중단 → 필요한 데이터 백업 → DB·NAT·정리 작업 삭제 → 잔존 리소스 보고 |

- RDS는 중지해도 연속 7일 후 자동으로 켜진다. 따라서 장기 미사용 시 중지가 아니라 **삭제**를 기본으로 한다.
- 계속 유지할 Cognito, S3, CloudFront는 별도 스택으로 나눠 `demo:down`의 영향을 받지 않게 한다.
- 데이터 삭제가 포함되므로 `demo:down`은 대상 목록을 보여주고 확인을 받는다.
- AWS에서의 첫 작업은 AWS Budgets 알림 설정이다.

## 4. 데이터 모델

금액은 모두 원 단위 정수, 시각은 UTC로 저장한다.

| 테이블 | 주요 컬럼 |
|---|---|
| `users` | id, cognito_sub(unique), created_at |
| `categories` | id, slug(unique), name |
| `products` | id, category_id, name, description, origin, image_url, is_active |
| `product_options` | id, product_id, label(예: 3kg), price, stock |
| `orders` | id(UUID), user_id, client_request_id, status, total_amount, 수령인·연락처·주소, created_at |
| `order_items` | id, order_id, option_id, product_name, option_label, unit_price, quantity |
| `payments` | id, order_id(unique), provider, provider_payment_id, status, amount, confirming_at, next_retry_at, retry_count, approved_at, last_error |

- DB 제약: `stock >= 0`, `quantity > 0`, `price > 0`.
- `orders(user_id, client_request_id)`는 unique로 두어 주문 버튼 중복 클릭을 막는다.
- `payments(provider, provider_payment_id)`도 unique로 둔다.
- `order_items`에는 주문 당시의 이름과 가격을 복사한다.
- 결제에 실패한 주문은 재사용하지 않고 새 주문을 만든다. 따라서 주문과 결제는 1:1이다.
- 이름과 이메일은 DB에 저장하지 않고 화면에서 ID 토큰의 값을 표시한다.
- 시연용 사이트이므로 배송 정보는 가짜 값을 입력하도록 안내한다.
- 테스트 결제로 줄어든 재고는 `stock:reset` 스크립트로 시드 수량까지 되돌린다. `CONFIRMING`이나 `REVIEW` 주문이 있으면 실행하지 않는다.

## 5. API

모든 경로는 `/api`로 시작한다.

| 메서드 | 경로 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/products` | 불필요 | 목록, 카테고리, 정렬, 페이지 |
| GET | `/products/:id` | 불필요 | 상세와 옵션 |
| POST | `/orders` | 필요 | 옵션 ID와 수량으로 주문 생성. 금액은 서버가 계산 |
| GET | `/orders` | 필요 | 내 주문 목록 |
| GET | `/orders/:id` | 필요 | 내 주문 상세, 결제 상태 확인 |
| POST | `/orders/:id/payment/confirm` | 필요 | 금액 검증 후 결제 승인 |

### 주문 입력 검증

1. 수량은 1~99의 정수만 허용하고, 주문 한 건의 품목은 최대 20개로 제한한다.
2. 같은 옵션이 여러 번 오면 수량을 합친 뒤 상한 99를 다시 검사한다.
3. 판매 중인 상품의 옵션인지 확인하고, DB 가격으로 금액을 계산한다. 화면이 보낸 가격은 받지 않는다.

### 공통 규칙

- 다른 사람의 주문은 404로 응답한다.
- 회원 행은 로그인 후 첫 API 호출에서 Cognito `sub`를 기준으로 생성한다.
- 오류 형식은 `{ code, message }`로 통일하고, 결제사의 원본 오류는 서버 로그에만 남긴다. 키와 토큰은 로그에 남기지 않는다.

## 6. 로그인

- Cognito 관리형 로그인 화면으로 이동하는 Authorization Code + PKCE 방식을 쓴다. 브라우저에는 client secret을 두지 않는다.
- 처음에는 구글 로그인만 제공한다.
- 로컬 개발용 가짜 로그인은 `AUTH_MODE=local`에서만 켠다. Lambda 환경에서 이 값이 발견되면 서버가 시작되지 않게 한다.

### API 접근 제한

- JWT authorizer의 issuer는 zipbox User Pool, audience는 zipbox 웹 앱 클라이언트 ID로 고정한다.
- Cognito에 전용 scope `zipbox/api`를 만들고 로그인이 필요한 모든 경로에 요구한다. 이 scope는 access token에만 들어가므로 ID token은 거절된다.
- 만료 토큰, ID token, 다른 앱 클라이언트의 토큰, scope 없는 토큰이 모두 거절되는지 배포 환경에서 검증한다.

### 먼저 할 실험

User Pool의 필수 속성은 생성 후 바꾸기 어렵다. **주문 기능을 만들기 전에 임시 User Pool로** 다음을 확인하고 최종 설정을 정한다.

- 이메일을 필수 속성으로 두지 않은 상태에서 구글, 이메일 가입, 이메일 없는 카카오 회원이 함께 동작하는지
- access token에 `zipbox/api` scope가 들어가는지

카카오 연동 시 참고할 내용:

- 카카오 공개 설정에서 issuer `https://kauth.kakao.com`, `client_secret_post`, RS256, JWKS의 `kid`를 확인했다. Cognito의 해당 요구 조건과 맞는다.
- 콜백은 `https://{Cognito 도메인}/oauth2/idpresponse`다.
- scope에는 `openid`를 반드시 넣는다. 이메일 동의항목 ID는 `account_email`이며 비즈 앱 또는 테스트 앱에서 설정할 수 있다.

## 7. 결제

### 7.1 실제 결제 방지

1. 토스 클라이언트 키와 시크릿 키는 `test_`로 시작하지 않으면 서버 시작과 화면 빌드를 실패시킨다.
2. **카카오페이 실제 API는 로컬을 포함한 모든 환경에서 호출하지 않는다.** 테스트 결제의 미출금이 공식적으로 확인될 때까지 가짜 결제 어댑터만 쓴다.
3. 결제 화면에 테스트 결제라는 안내를 항상 표시한다.

토스 문서는 테스트 환경에서 결제수단의 금액이 차감되지 않는다고 명시한다. 계약 전이므로 공식 문서에 공개된 테스트 키를 쓴다.

### 7.2 결제사 공통 인터페이스

```ts
interface PaymentProvider {
  confirm(input: ConfirmInput): Promise<ConfirmResult>
  lookup(payment: Payment): Promise<LookupResult>
}

type ConfirmResult = Approved | Rejected | Unknown
type LookupResult = Approved | Rejected | Pending | Unknown
```

구현체는 토스와 테스트용 가짜 결제 두 개다. 카카오페이에 필요한 준비 단계는 실제로 추가할 때 넣는다.
토스 승인은 `POST /v1/payments/confirm`이며 인증 후 10분 안에 호출해야 한다. 주문마다 고정된 `Idempotency-Key`를 보낸다.

### 7.3 상태

```text
PENDING ──→ CONFIRMING ──┬─→ PAID
   │                     ├─→ FAILED   (재고 복구)
   └─→ EXPIRED           └─→ REVIEW ──→ PAID 또는 FAILED
```

- `REVIEW`는 자동으로 결론을 내지 못해 사람이 확인해야 하는 상태다.
- 주문과 결제에 같은 상태를 쓰고 한 트랜잭션에서 함께 바꾼다.
- 모든 전이는 `UPDATE ... WHERE status = 이전 상태`로 처리하고, 변경된 행이 1개일 때만 다음으로 진행한다.

### 7.4 승인

1. 주문 소유자와 상태를 확인하고 요청 금액을 DB 금액과 비교한다.
2. **트랜잭션 A:** `PENDING → CONFIRMING`으로 바꾸고 결제사 ID, `confirming_at`, `next_retry_at = 현재 + 1분`을 저장한다. 이어서 재고를 `stock >= 수량` 조건으로 차감한다. 교착 상태를 줄이기 위해 옵션 ID 순서로 처리하며, 하나라도 부족하면 전체를 되돌리고 승인을 요청하지 않는다.
3. 트랜잭션 밖에서 결제사 승인 API를 호출한다.
4. 결과를 공통 함수로 처리한다.

| 결과 | 처리 |
|---|---|
| 승인, 금액 일치 | `completePayment()`: `PAID`로 변경 |
| 승인, 금액 불일치 | `REVIEW`로 변경하고 알림 |
| 명확한 거절 | `failPayment()`: `FAILED` 변경과 재고 복구를 **한 트랜잭션**으로 처리 |
| 시간 초과, 5xx, 해석할 수 없는 응답 | `CONFIRMING` 유지, 정리 작업에 맡김 |

이미 처리된 주문에 승인 요청이 다시 오면 결제사를 호출하지 않고 현재 상태를 반환한다.

### 7.5 정리 작업 (1분마다)

실시간 승인과 **같은 `completePayment()`, `failPayment()`를 사용한다.** 상태가 실제로 바뀐 경우에만 재고를 복구하므로 중복 실행돼도 한 번만 복구된다.

대상은 `next_retry_at`이 지난 `CONFIRMING`이다. 먼저 `next_retry_at`을 다음 시각으로 갱신한 실행만 결제사를 조회해 동시 처리를 막는다.

| 토스 조회 결과 | 판정 |
|---|---|
| `DONE` | 승인. 금액이 일치하면 `PAID`, 다르면 `REVIEW` |
| `ABORTED`, `EXPIRED` | 확정 실패. `FAILED`와 재고 복구 |
| `READY`, `IN_PROGRESS` | 미확정. 다시 조회 |
| 조회 오류, 결제 없음, 그 밖의 상태 | 미확정. 실패로 단정하지 않고 다시 조회 |

- 조회 시점은 첫 시도 후 1, 3, 8, 18, 38, 68분이다. 토스의 `EXPIRED` 전환 기준인 30분을 넘겨서까지 확인한다.
- 여섯 번 조회해도 미확정이면 `REVIEW`로 바꾸고 CloudWatch 알림을 이메일로 보낸다.
- `REVIEW`는 토스 상점 기록을 확인한 뒤 `payment:resolve` 스크립트로 `PAID` 또는 `FAILED`를 선택한다. 이 스크립트도 같은 공통 함수를 쓴다.
- 30분 지난 `PENDING`은 `EXPIRED`로 바꾼다. 아직 재고를 차감하지 않았으므로 복구는 없다.

로컬에서는 같은 함수를 주기적으로 실행해 EventBridge를 대신한다.

## 8. 화면

| 경로 | 화면 |
|---|---|
| `/` | 홈: 추천 상품, 카테고리 |
| `/products`, `/products/:id` | 목록, 상세 |
| `/cart` | 장바구니 |
| `/checkout` | 주문서, 결제 (로그인 필요) |
| `/payment/success`, `/payment/fail` | 결제 후 돌아오는 화면 |
| `/orders`, `/orders/:id` | 주문 내역과 상세 (로그인 필요) |
| `/auth/callback` | 로그인 후 돌아오는 화면 |

- 모바일 화면을 먼저 만들고 태블릿과 데스크톱으로 넓힌다.
- 장바구니에는 옵션 ID와 수량만 저장하고, 가격은 항상 서버에서 받아 표시한다.
- `CONFIRMING`과 `REVIEW`는 "결제 확인 중"으로 표시하고 다시 결제하지 않도록 안내한다.
- 로딩, 빈 목록, 오류 상태와 키보드 사용을 기본으로 지원한다.

## 9. 테스트

- **단위:** 금액 계산, 수량 검증(0, 음수, 소수, 상한 초과, 중복 옵션 합산), 상태 전이, 테스트 키 검사
- **통합(Docker MySQL):**
  - 마지막 재고를 동시에 주문하면 한 건만 성공
  - 승인 요청이 중복돼도 결제사 호출과 재고 차감은 한 번
  - 승인 거절과 정리 작업의 실패 처리가 겹쳐도 재고는 한 번만 복구
  - 승인 직후 서버가 종료된 주문을 정리 작업이 `PAID`로 복구
  - 조회가 계속 실패하면 `REVIEW`로 전환
  - 다른 회원의 주문은 404
- **화면:** 상품 → 장바구니 → 주문 → 결제 → 주문 내역. 자동 테스트에서는 가짜 결제를 쓰고, 토스 테스트 결제창은 손으로 확인한다.
- **배포 환경:** 서로 다른 두 계정으로 같은 주문 API를 연속 호출해 캐시로 정보가 새지 않는지 확인하고, 6장의 토큰 거절 조건을 확인한다.

## 10. 구현 순서

각 단계를 별도 커밋으로 나누고, 단계마다 빌드, 린트, 테스트를 통과시킨다.

1. **라이트 버전(0장)** ← 지금 할 일
2. 라이트 버전 AWS 배포(비용 알림 설정 먼저)
3. DB, 주문 저장, 재고, 결제 장애 복구
4. Cognito 최소 실험, 구글 로그인, 내 주문 내역
5. 이메일 회원가입, 카카오 로그인
6. 카카오페이(미출금이 공식 확인된 경우)

3단계에서 VPC와 RDS가 필요해지므로 그때 `demo:up`, `demo:down`을 만든다. 순서는 라이트 버전을 본 뒤 바꿀 수 있다.

## 11. 남은 확인 사항

| 항목 | 확인 시점 |
|---|---|
| 이메일 가입과 이메일 없는 카카오 회원을 한 User Pool에서 지원 가능한지 | 4단계 시작 |
| 토스 결제 조회 API 규격과 승인 오류 코드별 확정 실패 여부 | 3단계 시작 |
| NAT 인스턴스와 다른 구성의 실제 요금 비교 | 3단계 시작 |
| 카카오페이 테스트 결제의 미출금 여부 | 6단계 시작 전. 미확인 시 진행하지 않음 |

## 12. 참고 문서

- https://docs.tosspayments.com/reference
- https://docs.tosspayments.com/reference/using-api/api-keys
- https://docs.tosspayments.com/reference/using-api/authorization
- https://developers.kakaopay.com/docs/payment/online/single-payment
- https://developers.kakao.com/docs/ko/kakaologin/rest-api
- https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-oidc-idp.html
- https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html
- https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/RequestAndResponseBehaviorCustomOrigin.html
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_StopInstance.html
