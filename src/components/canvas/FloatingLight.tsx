import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Trail } from '@react-three/drei'
import * as THREE from 'three'
import type { GravityPointData } from '../../hooks/useGravity'

interface FloatingLightProps {
  gameState: {
    position: React.MutableRefObject<THREE.Vector3>
    update: (delta: number) => void
    status: string
  }
  gravity: {
    getForce: (pos: THREE.Vector3) => THREE.Vector3
    points: React.MutableRefObject<GravityPointData[]>
  }
  zenLevel: number
}

export function FloatingLight({ gameState, gravity, zenLevel }: FloatingLightProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const targetPos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    if (gameState.status !== 'playing' || !meshRef.current) return

    const basePos = gameState.position.current
    const force = gravity.getForce(basePos)

    targetPos.copy(basePos).add(force)
    meshRef.current.position.lerp(targetPos, 0.05)
    basePos.copy(meshRef.current.position)

    if (lightRef.current) {
      const hue = (zenLevel / 100) * 0.3 + 0.55
      lightRef.current.color.setHSL(hue, 0.8, 0.7)
      lightRef.current.intensity = 2 + (zenLevel / 100) * 3
    }
  })

  if (gameState.status !== 'playing') return null

  const trailWidth = 1 + (zenLevel / 100) * 2
  const trailColor = new THREE.Color('#88ccff').lerp(new THREE.Color('#ff88cc'), zenLevel / 100)

  return (
    <Trail
      width={trailWidth}
      length={6}
      color={trailColor}
      attenuation={(t) => t * t}
    >
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight
        ref={lightRef}
        distance={15}
        decay={2}
        color="#88ccff"
        intensity={2}
      />
    </Trail>
  )
}
