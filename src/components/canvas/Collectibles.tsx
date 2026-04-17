import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME } from '../../utils/constants'

interface CollectiblesProps {
  playerZ: React.MutableRefObject<THREE.Vector3>
  zenState: {
    zenLevel: React.MutableRefObject<number>
    addCollect: () => void
  }
  zenLevel: number
}

interface CollectItem {
  position: THREE.Vector3
  collected: boolean
  scale: number
  phase: number
}

export function Collectibles({ playerZ, zenState, zenLevel }: CollectiblesProps) {
  const groupRef = useRef<THREE.Group>(null)
  const count = GAME.COLLECTIBLE_COUNT

  const items = useMemo(() => {
    const arr: CollectItem[] = []
    for (let i = 0; i < count; i++) {
      arr.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * GAME.TUNNEL_RADIUS,
          (Math.random() - 0.5) * GAME.TUNNEL_RADIUS,
          -(10 + Math.random() * GAME.SPAWN_DISTANCE)
        ),
        collected: false,
        scale: 0.15 + Math.random() * 0.1,
        phase: Math.random() * Math.PI * 2,
      })
    }
    return arr
  }, [count])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const playerPos = playerZ.current
    const hue = (zenLevel / 100) * 0.3 + 0.1

    groupRef.current.children.forEach((child, i) => {
      const item = items[i]
      if (!item) return

      if (item.collected) {
        item.position.z = playerPos.z - GAME.SPAWN_DISTANCE - Math.random() * 20
        item.position.x = (Math.random() - 0.5) * GAME.TUNNEL_RADIUS
        item.position.y = (Math.random() - 0.5) * GAME.TUNNEL_RADIUS
        item.collected = false
        return
      }

      if (item.position.z - playerPos.z > GAME.DESPAWN_DISTANCE) {
        item.position.z = playerPos.z - GAME.SPAWN_DISTANCE - Math.random() * 20
      }

      const dist = item.position.distanceTo(playerPos)
      if (dist < GAME.COLLECT_RADIUS) {
        item.collected = true
        zenState.addCollect()
        return
      }

      const mesh = child as THREE.Mesh
      mesh.position.copy(item.position)
      mesh.position.y += Math.sin(state.clock.elapsedTime * 2 + item.phase) * 0.15
      mesh.rotation.x += delta * 1.5
      mesh.rotation.y += delta * 2

      const material = mesh.material as THREE.MeshStandardMaterial
      material.color.setHSL(hue, 0.9, 0.6)
      material.emissive.setHSL(hue, 0.9, 0.4)
    })
  })

  const hue = (zenLevel / 100) * 0.3 + 0.1

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <mesh key={i} scale={item.scale}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={new THREE.Color().setHSL(hue, 0.9, 0.6)}
            emissive={new THREE.Color().setHSL(hue, 0.9, 0.4)}
            emissiveIntensity={0.8}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}
