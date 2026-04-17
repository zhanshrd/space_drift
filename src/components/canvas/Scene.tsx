import { useRef, useCallback, useMemo } from 'react'
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { FloatingLight } from './FloatingLight'
import { StarField } from './StarField'
import { Environment } from './Environment'
import { SpaceDust } from './SpaceDust'
import { Collectibles } from './Collectibles'
import { GravityWell } from './GravityWell'
import { getColorsForZenLevel } from '../../utils/colors'
import * as THREE from 'three'

interface SceneProps {
  gameState: ReturnType<typeof import('../../hooks/useGameState').useGameState>
  zenState: ReturnType<typeof import('../../hooks/useZenState').useZenState>
  gravity: ReturnType<typeof import('../../hooks/useGravity').useGravity>
}

export function Scene({ gameState, zenState, gravity }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const cameraOffset = useMemo(() => new THREE.Vector3(0, 2.0, 8), [])
  const cameraLookAhead = useMemo(() => new THREE.Vector3(), [])
  const smoothPos = useMemo(() => new THREE.Vector3(0, 2.0, 8), [])

  useFrame((state, delta) => {
    if (gameState.status !== 'playing') return
    gameState.update(delta)
    zenState.addTime(delta)
    gravity.update()

    const playerPos = gameState.position.current
    const targetCamPos = playerPos.clone().add(cameraOffset)
    const t = state.clock.elapsedTime
    targetCamPos.x += Math.sin(t * 0.12) * 1.0
    targetCamPos.y += Math.cos(t * 0.09) * 0.5

    smoothPos.lerp(targetCamPos, 0.03)
    camera.position.copy(smoothPos)

    // 相机看向光点前方较远的位置，强调纵深飞入感
    cameraLookAhead.copy(playerPos).add(new THREE.Vector3(0, -0.3, -30))
    camera.lookAt(cameraLookAhead)
  })

  const handleClick = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (gameState.status !== 'playing') return
    e.stopPropagation()
    gravity.addPoint(e.point)
  }, [gameState.status, gravity])

  const zenLevel = zenState.zenLevel.current
  const colors = getColorsForZenLevel(zenLevel)

  // 色差偏移随禅定等级微增
  const chromaOffset = useMemo(
    () => new THREE.Vector2(0.0005 + (zenLevel / 100) * 0.002, 0.0005 + (zenLevel / 100) * 0.001),
    [zenLevel]
  )

  return (
    <>
      <color attach="background" args={[colors.background]} />
      <fog attach="fog" args={[colors.fog, 20, 180]} />

      <ambientLight intensity={0.15} color={colors.ambient} />
      <directionalLight
        position={[50, 30, 20]}
        intensity={2.0}
        color="#ffeedd"
      />

      <group ref={groupRef} onPointerDown={handleClick}>
        <FloatingLight
          gameState={gameState}
          gravity={gravity}
          zenLevel={zenLevel}
        />
        <StarField playerPos={gameState.position} zenLevel={zenLevel} />
        <Environment
          playerPos={gameState.position}
          zenLevel={zenLevel}
          colors={colors}
        />
        <SpaceDust playerPos={gameState.position} />
        <Collectibles
          playerZ={gameState.position}
          zenState={zenState}
          zenLevel={zenLevel}
        />
        <GravityWell points={gravity.points} />
      </group>

      <EffectComposer>
        <Bloom
          intensity={1.8}
          luminanceThreshold={0.15}
          luminanceSmoothing={0.95}
          mipmapBlur
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={chromaOffset}
          radialModulation={true}
          modulationOffset={0.5}
        />
      </EffectComposer>
    </>
  )
}
