import { useCallback, useEffect, useState } from 'react'

export function useFullscreen() {
  const [stageMode, setStageMode] = useState(false)

  useEffect(() => {
    const onFsChange = () => {
      const inNativeFs = Boolean(
        document.fullscreenElement ||
          (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
      )
      if (!inNativeFs) {
        setStageMode(false)
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    document.addEventListener('webkitfullscreenchange', onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      document.removeEventListener('webkitfullscreenchange', onFsChange)
    }
  }, [])

  const enterStage = useCallback(async () => {
    setStageMode(true)
    try {
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void>
      }
      if (el.requestFullscreen) {
        await el.requestFullscreen()
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen()
      }
    } catch {
      // Fallback to CSS fullscreen stage mode (works on iOS Safari too)
    }
  }, [])

  const exitStage = useCallback(async () => {
    setStageMode(false)
    try {
      const doc = document as Document & {
        webkitExitFullscreen?: () => Promise<void>
      }
      if (doc.fullscreenElement && doc.exitFullscreen) {
        await doc.exitFullscreen()
      } else if (
        (doc as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement &&
        doc.webkitExitFullscreen
      ) {
        await doc.webkitExitFullscreen()
      }
    } catch {
      // Ignore
    }
  }, [])

  const toggleStage = useCallback(() => {
    if (stageMode) {
      exitStage()
    } else {
      enterStage()
    }
  }, [stageMode, enterStage, exitStage])

  return { stageMode, enterStage, exitStage, toggleStage }
}
