import { useRef, useState, useCallback, useMemo } from 'react'
import * as THREE from 'three'
import { GAME } from '../utils/constants'

export function useGameState() {
  const [status, setStatus] = useState<'idle' | 'playing'>('idle')
  const positionRef = useRef(new THREE.Vector3(0, 0, 0))
  const timeRef = useRef(0)

  // 多组不同频率和相位的偏移，用于合成自然的漫游轨迹
  const wander = useMemo(() => ({
    // X 轴漫游参数
    xFreq1: 0.13 + Math.random() * 0.05,
    xFreq2: 0.31 + Math.random() * 0.08,
    xFreq3: 0.07 + Math.random() * 0.03,
    xPhase1: Math.random() * Math.PI * 2,
    xPhase2: Math.random() * Math.PI * 2,
    xPhase3: Math.random() * Math.PI * 2,
    // Y 轴漫游参数
    yFreq1: 0.17 + Math.random() * 0.06,
    yFreq2: 0.29 + Math.random() * 0.07,
    yFreq3: 0.09 + Math.random() * 0.04,
    yPhase1: Math.random() * Math.PI * 2,
    yPhase2: Math.random() * Math.PI * 2,
    yPhase3: Math.random() * Math.PI * 2,
    // Z 轴漫游参数（比 X/Y 慢，主导前进方向）
    zFreq1: 0.11 + Math.random() * 0.04,
    zFreq2: 0.23 + Math.random() * 0.06,
    zPhase1: Math.random() * Math.PI * 2,
    zPhase2: Math.random() * Math.PI * 2,
  }), [])

  const start = useCallback(() => {
    setStatus('playing')
    positionRef.current.set(0, 0, 0)
    timeRef.current = 0
  }, [])

  const update = useCallback((delta: number) => {
    if (status !== 'playing') return
    timeRef.current += delta
    const t = timeRef.current
    const bound = GAME.TUNNEL_RADIUS * 0.7

    // Z 轴：持续前进 + 缓慢波动
    positionRef.current.z -= GAME.AUTO_SPEED * delta
    positionRef.current.z += (
      Math.sin(t * wander.zFreq1 + wander.zPhase1) * 0.15 +
      Math.sin(t * wander.zFreq2 + wander.zPhase2) * 0.08
    ) * delta

    // X 轴：多频率叠加的自然漫游
    const targetX = (
      Math.sin(t * wander.xFreq1 + wander.xPhase1) * 3.5 +
      Math.sin(t * wander.xFreq2 + wander.xPhase2) * 1.8 +
      Math.sin(t * wander.xFreq3 + wander.xPhase3) * 0.8
    )
    positionRef.current.x += (targetX - positionRef.current.x) * 0.02

    // Y 轴：多频率叠加的自然漫游
    const targetY = (
      Math.sin(t * wander.yFreq1 + wander.yPhase1) * 2.5 +
      Math.sin(t * wander.yFreq2 + wander.yPhase2) * 1.2 +
      Math.cos(t * wander.yFreq3 + wander.yPhase3) * 0.6
    )
    positionRef.current.y += (targetY - positionRef.current.y) * 0.02

    // 软边界约束：接近边界时柔和平滑地折回
    const dist = Math.sqrt(
      positionRef.current.x ** 2 + positionRef.current.y ** 2
    )
    if (dist > bound) {
      const factor = 1 - (dist - bound) * 0.05
      positionRef.current.x *= factor
      positionRef.current.y *= factor
    }
  }, [status, wander])

  return {
    status,
    position: positionRef,
    time: timeRef,
    start,
    update,
  }
}
