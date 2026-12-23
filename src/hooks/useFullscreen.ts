import { useCallback, useEffect, useState, type RefObject } from 'react'

type FullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void>
}

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void>
}

function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false
  const doc = document as FullscreenDocument
  return Boolean(document.fullscreenEnabled || doc.webkitFullscreenEnabled)
}

async function requestFullscreen(element: HTMLElement): Promise<void> {
  const el = element as FullscreenElement
  if (typeof el.requestFullscreen === 'function') {
    await el.requestFullscreen()
    return
  }
  if (typeof el.webkitRequestFullscreen === 'function') {
    await el.webkitRequestFullscreen()
  }
}

async function exitFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument
  if (typeof document.exitFullscreen === 'function' && document.fullscreenElement) {
    await document.exitFullscreen()
    return
  }
  if (typeof doc.webkitExitFullscreen === 'function' && doc.webkitFullscreenElement) {
    await doc.webkitExitFullscreen()
  }
}

/** Real Fullscreen API for one element (standard + webkit). Enter only via `toggle`. */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const supported = isFullscreenSupported()

  useEffect(() => {
    const sync = () => setIsFullscreen(getFullscreenElement() === ref.current)
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('webkitfullscreenchange', sync)
    sync()
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      document.removeEventListener('webkitfullscreenchange', sync)
      if (getFullscreenElement() === ref.current) void exitFullscreen()
    }
  }, [ref])

  const toggle = useCallback(() => {
    const node = ref.current
    if (!node) return
    if (getFullscreenElement() === node) void exitFullscreen()
    else void requestFullscreen(node)
  }, [ref])

  return { isFullscreen, supported, toggle }
}
