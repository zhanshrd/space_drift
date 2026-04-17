import { useRef, useCallback } from 'react'
import * as THREE from 'three'
import { GAME } from '../utils/constants'
import type { GravityPointData } from '../types/game'

let gravityId = 0

export type { GravityPointData }

export function useGravity() {
  const pointsRef = useRef<GravityPointData[]>([])

  const addPoint = useCallback((worldPos: THREE.Vector3) => {
    const point: GravityPointData = {
      id: `gravity-${++gravityId}`,
      position: worldPos.clone(),
      createdAt: Date.now(),
      strength: GAME.GRAVITY_STRENGTH,
    }
    pointsRef.current = [...pointsRef.current, point]
  }, [])

  const update = useCallback(() => {
    const now = Date.now()
    pointsRef.current = pointsRef.current.filter(
      (p) => now - p.createdAt < GAME.GRAVITY_DURATION
    )
  }, [])

  const getForce = useCallback((pos: THREE.Vector3): THREE.Vector3 => {
    const force = new THREE.Vector3(0, 0, 0)
    const now = Date.now()

    for (const point of pointsRef.current) {
      const age = (now - point.createdAt) / GAME.GRAVITY_DURATION
      const strength = point.strength * (1 - age)
      const dir = point.position.clone().sub(pos)
      const dist = Math.max(dir.length(), 0.5)
      dir.normalize().multiplyScalar(strength * GAME.GRAVITY_PULL / dist)
      force.add(dir)
    }

    return force
  }, [])

  return {
    points: pointsRef,
    addPoint,
    update,
    getForce,
  }
}
