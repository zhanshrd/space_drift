import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME } from '../../utils/constants'

interface StarFieldProps {
  playerPos: React.MutableRefObject<THREE.Vector3>
  zenLevel: number
}

// 生成单个星星的固定参数
interface StarData {
  x: number; y: number
  zOffset: number  // 相对于玩家的 z 偏移
  baseScale: number
  twinkleSpeed: number
  twinklePhase: number
  hueOffset: number
  brightness: number
}

export function StarField({ playerPos, zenLevel }: StarFieldProps) {
  // ---- 背景恒星（跟随玩家无限循环）----
  const starRef = useRef<THREE.InstancedMesh>(null)
  const starCount = GAME.STAR_COUNT
  const STAR_RANGE_Z = 260   // 星星分布的 z 深度范围
  const STAR_RANGE_XY = 100  // 星星分布的 x/y 范围

  const stars = useMemo(() =>
    Array.from({ length: starCount }, (): StarData => ({
      x: (Math.random() - 0.5) * STAR_RANGE_XY * 2,
      y: (Math.random() - 0.5) * STAR_RANGE_XY * 2,
      zOffset: (Math.random() - 0.3) * STAR_RANGE_Z,  // 偏向前方分布
      baseScale: 0.03 + Math.random() * 0.1,
      twinkleSpeed: 0.8 + Math.random() * 4,
      twinklePhase: Math.random() * Math.PI * 2,
      hueOffset: Math.random() * 0.2,
      brightness: 0.5 + Math.random() * 0.5,
    }))
  , [starCount])

  // ---- 银河带（跟随玩家无限循环）----
  const mwRef = useRef<THREE.InstancedMesh>(null)
  const mwCount = GAME.MILKYWAY_STAR_COUNT
  const MW_RANGE_Z = 260

  const milkyWay = useMemo(() =>
    Array.from({ length: mwCount }, (): StarData => {
      const along = (Math.random() - 0.3) * MW_RANGE_Z
      const spread = (Math.random() - 0.5) * 6
      const bandAngle = 0.3
      return {
        x: spread * Math.cos(bandAngle) + (Math.random() - 0.5) * 2,
        y: spread * Math.sin(bandAngle) + (Math.random() - 0.5) * 30,
        zOffset: along,
        baseScale: 0.015 + Math.random() * 0.04,
        twinkleSpeed: 1 + Math.random() * 2,
        twinklePhase: Math.random() * Math.PI * 2,
        hueOffset: Math.random() * 0.1,
        brightness: 0.3 + Math.random() * 0.5,
      }
    })
  , [mwCount])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  // 计算相对于玩家的循环 z 位置
  const wrapZ = (zOffset: number, playerZ: number, range: number) => {
    let relZ = zOffset - (playerZ % range)
    if (relZ > range * 0.5) relZ -= range
    if (relZ < -range * 0.5) relZ += range
    return playerZ + relZ
  }

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const pz = playerPos.current.z
    const baseHue = (zenLevel / 100) * 0.15 + 0.55

    // 更新背景恒星
    if (starRef.current) {
      for (let i = 0; i < starCount; i++) {
        const s = stars[i]
        const worldZ = wrapZ(s.zOffset, pz, STAR_RANGE_Z)
        dummy.position.set(s.x, s.y, worldZ)
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase)
        const sc = s.baseScale * (0.6 + twinkle * 0.8)
        dummy.scale.set(sc, sc, sc)
        dummy.updateMatrix()
        starRef.current.setMatrixAt(i, dummy.matrix)
        const lum = s.brightness * (0.5 + twinkle * 0.5)
        tmpColor.setHSL((baseHue + s.hueOffset) % 1, 0.15 + twinkle * 0.25, lum)
        starRef.current.setColorAt(i, tmpColor)
      }
      starRef.current.instanceMatrix.needsUpdate = true
      if (starRef.current.instanceColor) starRef.current.instanceColor.needsUpdate = true
    }

    // 更新银河带
    if (mwRef.current) {
      for (let i = 0; i < mwCount; i++) {
        const s = milkyWay[i]
        const worldZ = wrapZ(s.zOffset, pz, MW_RANGE_Z)
        dummy.position.set(s.x, s.y, worldZ)
        const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase)
        const sc = s.baseScale * (0.5 + twinkle * 0.6)
        dummy.scale.set(sc, sc, sc)
        dummy.updateMatrix()
        mwRef.current.setMatrixAt(i, dummy.matrix)
        tmpColor.setHSL((0.08 + s.hueOffset * 0.5) % 1, 0.3 + twinkle * 0.2, s.brightness * (0.4 + twinkle * 0.4))
        mwRef.current.setColorAt(i, tmpColor)
      }
      mwRef.current.instanceMatrix.needsUpdate = true
      if (mwRef.current.instanceColor) mwRef.current.instanceColor.needsUpdate = true
    }
  })

  return (
    <>
      {/* 背景恒星 */}
      <instancedMesh ref={starRef} args={[undefined, undefined, starCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 4, 4]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* 银河带 */}
      <instancedMesh ref={mwRef} args={[undefined, undefined, mwCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 3, 3]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </>
  )
}
