// 카카오(다음) 우편번호 서비스. 키 없이 쓰는 외부 스크립트다.
interface PostcodeResult {
  zonecode: string
  roadAddress: string
  jibunAddress: string
}

declare global {
  interface Window {
    daum?: { Postcode: new (options: { oncomplete: (result: PostcodeResult) => void }) => { open: () => void } }
  }
}

const SRC = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'

export function loadPostcode() {
  if (document.querySelector(`script[src="${SRC}"]`)) return
  const script = document.createElement('script')
  script.src = SRC
  script.onerror = () => script.remove()
  document.head.append(script)
}

export function openPostcode(oncomplete: (result: PostcodeResult) => void) {
  if (!window.daum) {
    loadPostcode()
    return false
  }
  new window.daum.Postcode({ oncomplete }).open()
  return true
}
