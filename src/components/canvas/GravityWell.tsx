import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME } from '../../utils/constants'
import type { GravityPointData } from '../../hooks/useGravity'

interface GravityWellProps {
  points: React.MutableRefObject<GravityPointData[]>
}

export function GravityWell({ points }: GravityWellProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    if (!groupRef.current) return
    const now = Date.now()

    groupRef.current.children.forEach((child, i) => {
      const point = points.current[i]
      if (!point) {
        child.visible = false
        return
      }

      const age = (now - point.createdAt) / GAME.GRAVITY_DURATION
      if (age >= 1) {
        child.visible = false
        return
      }

      child.visible = true
      child.position.copy(point.position)

      const scale = 0.5 + age * 3
      child.scale.set(scale, scale, scale)

      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
      material.opacity = (1 - age) * 0.5
    })
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <ringGeometry args={[0.8, 1, 32]} />
          <meshBasicMaterial
            color="#66aaff"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
