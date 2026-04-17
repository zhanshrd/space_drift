import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME } from '../../utils/constants'

// 近景太空尘埃 - 提供速度感和深度感

interface DustParticle {
  x: number; y: number; z: number
  baseScale: number
  speed: number
  hueOffset: number
}

export function SpaceDust({ playerPos }: { playerPos: React.MutableRefObject<THREE.Vector3> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = GAME.DUST_COUNT

  const particles = useMemo(() =>
    Array.from({ length: count }, (): DustParticle => ({
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 30,
      baseScale: 0.008 + Math.random() * 0.015,
      speed: 0.3 + Math.random() * 0.7,
      hueOffset: Math.random() * 0.3,
    }))
  , [count])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  useFrame((state) => {
    if (!meshRef.current) return
    const z = playerPos.current.z
    const t = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      const p = particles[i]
      // 尘埃相对于玩家位置的循环
      let relZ = ((p.z - z * p.speed) % 30 + 30) % 30 - 15
      dummy.position.set(
        p.x + Math.sin(t * 0.2 + i) * 0.1,
        p.y + Math.cos(t * 0.15 + i * 0.7) * 0.08,
        z + relZ
      )
      dummy.scale.setScalar(p.baseScale)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
      tmpColor.setHSL(0.55 + p.hueOffset, 0.2, 0.5 + Math.random() * 0.3)
      meshRef.current.setColorAt(i, tmpColor)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 3, 3]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.6} />
    </instancedMesh>
  )
}
