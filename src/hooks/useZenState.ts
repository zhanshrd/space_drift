import { useRef, useCallback } from 'react'
import { GAME } from '../utils/constants'

export function useZenState() {
  const zenRef = useRef(0)

  const addTime = useCallback((delta: number) => {
    zenRef.current = Math.min(
      GAME.ZEN_LEVEL_MAX,
      zenRef.current + GAME.ZEN_TIME_RATE * delta
    )
  }, [])

  const addCollect = useCallback(() => {
    zenRef.current = Math.min(
      GAME.ZEN_LEVEL_MAX,
      zenRef.current + GAME.ZEN_COLLECT_RATE
    )
  }, [])

  const reset = useCallback(() => {
    zenRef.current = 0
  }, [])

  return {
    zenLevel: zenRef,
    addTime,
    addCollect,
    reset,
  }
}
