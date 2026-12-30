/**
 * 실제 결제와 키 노출을 막기 위해 정해진 종류의 테스트 키가 아니면 실행을 중단한다.
 * 클라이언트 키 자리에 시크릿 키를 넣으면 화면 코드에 노출되므로 접두어를 구분한다.
 */
export function assertTestKey(name: string, value: string | undefined, prefix: 'test_ck_' | 'test_sk_'): string {
  if (!value?.startsWith(prefix) || value.length === prefix.length) {
    throw new Error(`${name}에는 ${prefix}로 시작하는 토스 테스트 키를 설정해야 합니다. (.env.example 참고)`)
  }
  return value
}
