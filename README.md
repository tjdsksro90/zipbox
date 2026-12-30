# zipbox

농산물 쇼핑몰 포트폴리오. 결제는 토스페이먼츠 테스트 결제만 사용하며 실제 돈은 오가지 않는다.

## 실행

1. `npm install`
2. `.env.example`을 `.env`로 복사하고, [토스페이먼츠 개발자센터](https://developers.tosspayments.com)의 **API 개별 연동 키**(테스트)를 넣는다.
3. `npm run dev` 후 http://localhost:5173 접속

화면(Vite)과 승인 API(Hono, 8787 포트)가 함께 실행된다. 키가 `test_`로 시작하지 않으면 실행되지 않는다.

## 확인

`npm run build`, `npm run lint`, `npm test`

## 구조

```text
src/       React 화면
server/    Hono API (결제 승인)
shared/    상품 데이터, 금액 계산, 입력 검증
docs/      설계서
design/    시안
```
