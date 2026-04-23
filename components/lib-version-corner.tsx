"use client"

import { useEffect, useState } from "react"
import { getJavaApiBaseUrl } from "@/lib/java-api-base"

export function LibVersionCorner() {
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(`${getJavaApiBaseUrl()}/api/lib-version`, { cache: "no-store" })
        if (!res.ok) return
        const data = (await res.json()) as { text?: string }
        if (!cancelled && data.text) setLabel(data.text)
      } catch {
        /* Java 미기동 등 — 표시 생략 */
      }
    }
    load()
  }, [])

  if (!label) return null

  return (
    <div
      className="pointer-events-none fixed bottom-3 right-3 z-50 select-none text-xs tabular-nums text-muted-foreground/80"
      aria-hidden
    >
      {label}
    </div>
  )
}
