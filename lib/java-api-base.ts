/**
 * Java API(기본 :8080) 베이스 URL.
 * LAN에서 http://192.168.1.2:3000 처럼 열면 동일 호스트의 :8080 으로 요청됩니다.
 * 고정 URL이 필요하면 .env.local 에 NEXT_PUBLIC_JAVA_API_BASE=http://192.168.1.2:8080
 */
export function getJavaApiBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_JAVA_API_BASE?.trim()
  if (fromEnv) return fromEnv.replace(/\/$/, "")

  if (typeof window === "undefined") {
    return "http://localhost:8080"
  }

  const { protocol, hostname } = window.location
  return `${protocol}//${hostname}:8080`
}
