import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GAME } from '../../utils/constants'

interface EnvironmentProps {
  playerPos: React.MutableRefObject<THREE.Vector3>
  zenLevel: number
  colors: {
    geometry: THREE.Color
  }
}

// ============ 程序化星球纹理生成（Canvas 2D） ============

// 简单的 2D 噪声
function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const a = hash2D(ix, iy), b = hash2D(ix + 1, iy)
  const c = hash2D(ix, iy + 1), d = hash2D(ix + 1, iy + 1)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

function fbm2D(x: number, y: number, octaves: number): number {
  let v = 0, a = 0.5, freq = 1
  for (let i = 0; i < octaves; i++) {
    v += a * smoothNoise(x * freq, y * freq)
    freq *= 2; a *= 0.5
  }
  return v
}

function createPlanetTexture(
  type: number, hue: number, seed: number
): THREE.CanvasTexture {
  const W = 1024, H = 512
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')!
  const imgData = ctx.createImageData(W, H)
  const d = imgData.data

  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const u = px / W, v = py / H
      const nx = u * 8 + seed, ny = v * 4 + seed * 0.7

      let r: number, g: number, b: number

      if (type === 0) {
        // 岩石星球 — 多层地形 + 峡谷 + 陨石坑 + 极地冰盖
        const n1 = fbm2D(nx * 2, ny * 2, 7)
        const n2 = fbm2D(nx * 4 + 3.7, ny * 4 + 1.2, 5)
        const detail = fbm2D(nx * 8, ny * 8, 4) * 0.15

        // 峡谷裂缝
        const ridge = Math.abs(Math.sin((n1 * 12 + n2 * 6) * 3.14))
        const crack = ridge < 0.08 ? (0.08 - ridge) * 8 : 0

        // 陨石坑
        const crater = smoothNoise(px * 0.03 + seed * 3, py * 0.03)
        const crater2 = smoothNoise(px * 0.07 + seed * 7, py * 0.07 + 2.3)
        const craterMask = crater > 0.72 ? (crater - 0.72) * 3.5 : 0
        const craterMask2 = crater2 > 0.78 ? (crater2 - 0.78) * 4 : 0

        const val = n1 * 0.5 + n2 * 0.3 + detail - craterMask * 0.3 - craterMask2 * 0.2 - crack * 0.5

        // 多色地形：低地暗红、平原棕灰、高原黄褐
        const low = new THREE.Color().setHSL(hue - 0.02, 0.4, 0.12)
        const mid = new THREE.Color().setHSL(hue + 0.02, 0.3, 0.28)
        const high = new THREE.Color().setHSL(hue + 0.06, 0.25, 0.42)
        const peak = new THREE.Color().setHSL(hue + 0.1, 0.15, 0.55)
        const t = Math.max(0, Math.min(1, (val + 0.2) * 1.5))
        let base: THREE.Color
        if (t < 0.3) base = low.clone().lerp(mid, t / 0.3)
        else if (t < 0.65) base = mid.clone().lerp(high, (t - 0.3) / 0.35)
        else base = high.clone().lerp(peak, (t - 0.65) / 0.35)

        // 极地冰盖
        const polar = Math.abs(v - 0.5) * 2
        const iceNoise = fbm2D(nx * 3 + 5, ny * 3, 3) * 0.15
        const ice = new THREE.Color(0.82, 0.88, 0.95)
        base.lerp(ice, Math.max(0, (polar - 0.6 + iceNoise) * 3.5))

        // 峡谷高光
        if (crack > 0) base.multiplyScalar(0.4 + crack * 0.3)

        r = base.r * 255; g = base.g * 255; b = base.b * 255

      } else if (type === 1) {
        // 气态巨星 — 丰富条带 + 涡旋 + 多层风暴
        const band1 = Math.sin(v * 30 + fbm2D(nx, ny, 5) * 5)
        const band2 = Math.sin(v * 15 + fbm2D(nx * 0.5 + 2, ny * 0.5, 3) * 3) * 0.5
        const turb = fbm2D(nx * 4, ny * 4, 6)
        const swirl = fbm2D(nx * 2 + turb * 2, ny * 2 + turb, 4)

        const bandVal = (band1 + band2) * 0.35 + 0.5

        // 多层条带色彩
        const c1 = new THREE.Color().setHSL(hue, 0.5, 0.22)        // 深色带
        const c2 = new THREE.Color().setHSL(hue + 0.03, 0.6, 0.45) // 亮色带
        const c3 = new THREE.Color().setHSL(hue - 0.04, 0.4, 0.18) // 暗带
        const c4 = new THREE.Color().setHSL(hue + 0.08, 0.55, 0.55) // 高亮带
        let col: THREE.Color
        if (bandVal < 0.35) col = c3.clone().lerp(c1, bandVal / 0.35)
        else if (bandVal < 0.6) col = c1.clone().lerp(c2, (bandVal - 0.35) / 0.25)
        else if (bandVal < 0.8) col = c2.clone().lerp(c4, (bandVal - 0.6) / 0.2)
        else col = c4.clone()

        col.lerp(c3, swirl * 0.35)

        // 大红斑（椭圆风暴）
        const spotX = (u - 0.35) * 5, spotY = (v - 0.42) * 10
        const spotDist = Math.sqrt(spotX * spotX + spotY * spotY)
        if (spotDist < 0.8) {
          const spotIntensity = Math.max(0, 1 - spotDist / 0.8)
          const spotDetail = fbm2D(nx * 6, ny * 6, 4) * 0.3
          const spotCol = new THREE.Color().setHSL(hue + 0.06, 0.7, 0.35 + spotDetail)
          col.lerp(spotCol, spotIntensity * spotIntensity * 0.8)
        }

        // 第二风暴点
        const s2X = (u - 0.7) * 6, s2Y = (v - 0.6) * 12
        const s2Dist = Math.sqrt(s2X * s2X + s2Y * s2Y)
        if (s2Dist < 0.5) {
          const s2Col = new THREE.Color().setHSL(hue - 0.08, 0.5, 0.5)
          col.lerp(s2Col, Math.max(0, 1 - s2Dist / 0.5) * 0.6)
        }

        r = col.r * 255; g = col.g * 255; b = col.b * 255

      } else {
        // 冰/海洋星球 — 深浅水域 + 大陆 + 云层 + 极光
        const ocean1 = fbm2D(nx * 2, ny * 2, 6)
        const ocean2 = fbm2D(nx * 4 + 5, ny * 4, 4) * 0.3
        const oceanVal = ocean1 + ocean2

        const deepSea = new THREE.Color().setHSL(hue, 0.6, 0.08)
        const sea = new THREE.Color().setHSL(hue + 0.02, 0.55, 0.2)
        const shallow = new THREE.Color().setHSL(hue + 0.05, 0.5, 0.38)
        const beach = new THREE.Color().setHSL(hue + 0.12, 0.35, 0.5)
        const forest = new THREE.Color().setHSL(0.3, 0.4, 0.25)
        const mountain = new THREE.Color().setHSL(hue + 0.08, 0.2, 0.35)

        let col: THREE.Color
        if (oceanVal < 0.35) col = deepSea.clone().lerp(sea, oceanVal / 0.35)
        else if (oceanVal < 0.48) col = sea.clone().lerp(shallow, (oceanVal - 0.35) / 0.13)
        else if (oceanVal < 0.52) col = shallow.clone().lerp(beach, (oceanVal - 0.48) / 0.04)
        else if (oceanVal < 0.65) col = beach.clone().lerp(forest, (oceanVal - 0.52) / 0.13)
        else col = forest.clone().lerp(mountain, Math.min(1, (oceanVal - 0.65) / 0.2))

        // 云层（多层）
        const cloud1 = fbm2D(nx * 3 + 1.5, ny * 3, 5)
        const cloud2 = fbm2D(nx * 5 + 8.3, ny * 5, 3)
        const cloudVal = Math.max(cloud1, cloud2 * 0.7)
        if (cloudVal > 0.42) {
          const cloudCol = new THREE.Color(0.9, 0.93, 0.97)
          col.lerp(cloudCol, Math.min(1, (cloudVal - 0.42) * 2.2) * 0.7)
        }

        // 极光（极地区域的绿色光晕）
        const polar = Math.abs(v - 0.5) * 2
        if (polar > 0.75) {
          const aurora = fbm2D(nx * 6 + 10, ny * 4, 4)
          const auroraCol = new THREE.Color().setHSL(0.3, 0.7, 0.45)
          col.lerp(auroraCol, Math.max(0, (polar - 0.75) * 3) * aurora * 0.5)
        }

        // 冰盖
        if (polar > 0.82) {
          const iceCol = new THREE.Color(0.88, 0.92, 0.98)
          col.lerp(iceCol, Math.min(1, (polar - 0.82) * 6))
        }

        r = col.r * 255; g = col.g * 255; b = col.b * 255
      }

      const idx = (py * W + px) * 4
      d[idx] = Math.min(255, Math.max(0, r))
      d[idx + 1] = Math.min(255, Math.max(0, g))
      d[idx + 2] = Math.min(255, Math.max(0, b))
      d[idx + 3] = 255
    }
  }

  ctx.putImageData(imgData, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ============ 共享数据类型 ============

export interface PlanetItem {
  position: THREE.Vector3
  scale: number
  rotSpeed: number
  hue: number
  hasRing: boolean
  ringTilt: number
  ringRadius: number
  planetType: number  // 0=rocky, 1=gas, 2=ice
  seed: number
}

// ============ 星球组件 ============

function Planets({
  items,
  materials,
  playerPos,
  zenLevel,
}: {
  items: PlanetItem[]
  materials: THREE.Material[]
  playerPos: React.MutableRefObject<THREE.Vector3>
  zenLevel: number
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame(() => {
    const z = playerPos.current.z

    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      const isNearGiant = i < 6
      if (item.position.z - z > GAME.DESPAWN_DISTANCE) {
        item.position.z = z - (isNearGiant ? 600 + Math.random() * 1000 : GAME.SPAWN_DISTANCE + Math.random() * 30)
        item.position.x = (Math.random() - 0.5) * (isNearGiant ? 300 : GAME.TUNNEL_RADIUS * 1.2)
        item.position.y = (Math.random() - 0.5) * (isNearGiant ? 180 : GAME.TUNNEL_RADIUS)
      }

      const mesh = meshRefs.current[i]
      if (mesh) {
        mesh.position.copy(item.position)
        mesh.rotation.y += item.rotSpeed * 0.02
        const mat = mesh.material as THREE.MeshStandardMaterial
        const zenHue = (zenLevel / 100) * 0.35 + 0.05
        const hue = (item.hue + zenHue) % 1
        mat.emissive.setHSL(hue, 0.4, 0.08 + (zenLevel / 100) * 0.12)
      }
    }
  })

  return (
    <group>
      {items.map((item, i) => (
        <mesh
          key={i}
          ref={(el) => { meshRefs.current[i] = el }}
          position={[item.position.x, item.position.y, item.position.z]}
          scale={item.scale}
          material={materials[i]}
        >
          <sphereGeometry args={[1, 32, 32]} />
        </mesh>
      ))}
    </group>
  )
}

// ============ 粒子星环（动态 BufferGeometry，每帧按真实轨道圆弧计算） ============

interface RingParticle {
  planetIdx: number
  angle: number
  radius: number
  speed: number
  yOffset: number
  trailScale: number
}

const TRAIL_SEGMENTS = 20
const TRAIL_ARC = 0.5       // 尾迹弧度跨度（沿轨道圆的角度）
const HEAD_WIDTH = 0.015    // 粒子头部宽度（超小亮点）
const TAIL_WIDTH = 0.003    // 尾部宽度

function PlanetRings({
  planetItems,
  playerPos,
  zenLevel,
}: {
  planetItems: PlanetItem[]
  playerPos: React.MutableRefObject<THREE.Vector3>
  zenLevel: number
}) {
  const meshRef = useRef<THREE.Mesh>(null)

  // 为有星环的星球生成粒子
  const particles = useMemo(() => {
    const result: RingParticle[] = []
    const ringPlanets = planetItems.filter(p => p.hasRing)
    const perPlanet = Math.floor(GAME.RING_PARTICLE_COUNT / Math.max(ringPlanets.length, 1))

    ringPlanets.forEach((planet) => {
      const pIdx = planetItems.indexOf(planet)
      for (let i = 0; i < perPlanet; i++) {
        result.push({
          planetIdx: pIdx,
          angle: Math.random() * Math.PI * 2,
          radius: planet.ringRadius + (Math.random() - 0.5) * 10.0,
          speed: 0.06 + Math.random() * 0.12,
          yOffset: (Math.random() - 0.5) * 0.3,
          trailScale: 0.5 + Math.random() * 1.5,
        })
      }
    })
    return result
  }, [planetItems])

  // 每个粒子产生 (TRAIL_SEGMENTS+1)*2 个顶点
  const vertsPerParticle = (TRAIL_SEGMENTS + 1) * 2
  const totalVerts = particles.length * vertsPerParticle

  // 创建动态几何体
  const { geometry, posArray, colArray } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(totalVerts * 3)
    const col = new Float32Array(totalVerts * 3)

    // 索引：每个粒子有 TRAIL_SEGMENTS 个四边形，每个四边形 2 个三角形
    const indices: number[] = []
    for (let p = 0; p < particles.length; p++) {
      const baseVert = p * vertsPerParticle
      for (let s = 0; s < TRAIL_SEGMENTS; s++) {
        const bv = baseVert + s * 2
        indices.push(bv, bv + 1, bv + 2)
        indices.push(bv + 1, bv + 3, bv + 2)
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    geo.setIndex(indices)

    return { geometry: geo, posArray: pos, colArray: col }
  }, [totalVerts, particles.length])

  useFrame(() => {
    const t = Date.now() * 0.001
    let vi = 0 // 顶点数组写入偏移（float 索引）

    for (const p of particles) {
      const planet = planetItems[p.planetIdx]
      if (!planet) {
        vi += vertsPerParticle * 3
        continue
      }

      const currentAngle = p.angle + t * p.speed
      const tilt = planet.ringTilt
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      const px = planet.position.x
      const py = planet.position.y
      const pz = planet.position.z
      const R = p.radius
      const sc = p.trailScale

      // 星环平面的法线方向（用于宽度的偏移）
      // 倾斜前法线是 (0,1,0)，倾斜后绕 X 轴旋转
      const upX = 0
      const upY = cosT
      const upZ = sinT

      for (let s = 0; s <= TRAIL_SEGMENTS; s++) {
        const st = s / TRAIL_SEGMENTS  // 0=尾部（远端）, 1=头部（粒子端）

        // 沿轨道圆从尾到头取点：尾在 currentAngle - TRAIL_ARC，头在 currentAngle
        const a = currentAngle - TRAIL_ARC * (1 - st)

        // 在轨道平面上的位置（未倾斜）
        const ox = Math.cos(a) * R
        const oz = Math.sin(a) * R

        // 应用绕 X 轴的倾斜
        const wx = ox
        const wy = p.yOffset * cosT - oz * sinT
        const wz = p.yOffset * sinT + oz * cosT

        // 宽度：头部宽，尾部窄
        const w = (TAIL_WIDTH + (HEAD_WIDTH - TAIL_WIDTH) * st) * sc

        // 亮度：头部最亮，尾部最暗
        const bright = 0.1 + st * 0.9  // 0.1 → 1.0

        // 上顶点（沿环面法线方向偏移）
        posArray[vi]     = px + wx + upX * w
        posArray[vi + 1] = py + wy + upY * w
        posArray[vi + 2] = pz + wz + upZ * w
        colArray[vi]     = bright
        colArray[vi + 1] = bright * 0.95
        colArray[vi + 2] = bright * 0.85
        vi += 3

        // 下顶点
        posArray[vi]     = px + wx - upX * w
        posArray[vi + 1] = py + wy - upY * w
        posArray[vi + 2] = pz + wz - upZ * w
        colArray[vi]     = bright * 0.7
        colArray[vi + 1] = bright * 0.65
        colArray[vi + 2] = bright * 0.55
        vi += 3
      }
    }

    geometry.attributes.position.needsUpdate = true
    geometry.attributes.color.needsUpdate = true
  })

  if (particles.length === 0) return null

  return (
    <mesh ref={meshRef} geometry={geometry} frustumCulled={false}>
      <meshBasicMaterial
        toneMapped={false}
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
        vertexColors
      />
    </mesh>
  )
}

// ============ 体积星云（粒子团） ============

interface NebulaCluster {
  center: THREE.Vector3
  particles: THREE.Vector3[]
  hue: number
  spread: number
}

function Nebulae({ playerPos, zenLevel }: { playerPos: React.MutableRefObject<THREE.Vector3>; zenLevel: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const clusterCount = GAME.NEBULA_CLUSTER_COUNT
  const perCluster = GAME.NEBULA_PARTICLES_PER_CLUSTER
  const total = clusterCount * perCluster

  const clusters = useMemo(() =>
    Array.from({ length: clusterCount }, (): NebulaCluster => {
      const spread = 3 + Math.random() * 6
      return {
        center: new THREE.Vector3(
          (Math.random() - 0.5) * GAME.TUNNEL_RADIUS * 3,
          (Math.random() - 0.5) * GAME.TUNNEL_RADIUS * 2,
          -25 - Math.random() * GAME.SPAWN_DISTANCE * 1.8
        ),
        particles: Array.from({ length: perCluster }, () => {
          const u1 = Math.random(), u2 = Math.random()
          const gauss = Math.sqrt(-2 * Math.log(Math.max(u1, 0.0001))) * Math.cos(2 * Math.PI * u2)
          const gauss2 = Math.sqrt(-2 * Math.log(Math.max(u2, 0.0001))) * Math.cos(2 * Math.PI * u1)
          return new THREE.Vector3(gauss * spread * 0.4, gauss2 * spread * 0.4, (Math.random() - 0.5) * spread)
        }),
        hue: Math.random(),
        spread,
      }
    })
  , [clusterCount, perCluster, total])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  useFrame((state) => {
    if (!meshRef.current) return
    const z = playerPos.current.z
    const t = state.clock.elapsedTime
    const zenHue = (zenLevel / 100) * 0.4 + 0.05
    let idx = 0

    for (const cluster of clusters) {
      if (cluster.center.z - z > GAME.DESPAWN_DISTANCE + 20) {
        cluster.center.z = z - GAME.SPAWN_DISTANCE * 1.8 - Math.random() * 40
        cluster.center.x = (Math.random() - 0.5) * GAME.TUNNEL_RADIUS * 3
        cluster.center.y = (Math.random() - 0.5) * GAME.TUNNEL_RADIUS * 2
      }

      for (const offset of cluster.particles) {
        const drift = Math.sin(t * 0.1 + idx * 0.3) * 0.15
        dummy.position.set(
          cluster.center.x + offset.x + drift,
          cluster.center.y + offset.y + Math.cos(t * 0.08 + idx * 0.2) * 0.1,
          cluster.center.z + offset.z
        )
        const breathe = 0.8 + 0.4 * Math.sin(t * 0.3 + idx * 0.5)
        const sc = (0.3 + Math.random() * 0.3) * breathe
        dummy.scale.set(sc, sc, sc)
        dummy.updateMatrix()
        meshRef.current.setMatrixAt(idx, dummy.matrix)

        const hue = (cluster.hue + zenHue) % 1
        const sat = 0.4 + (zenLevel / 100) * 0.4
        const lum = 0.15 + (zenLevel / 100) * 0.3
        tmpColor.setHSL(hue, sat, lum)
        meshRef.current.setColorAt(idx, tmpColor)
        idx++
      }
    }
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, total]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial
        transparent
        opacity={0.12}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  )
}

// ============ 主组件（状态提升） ============

export function Environment({ playerPos, zenLevel, colors }: EnvironmentProps) {
  // 星球数据提升到此处，Planets 和 PlanetRings 共享
  const planetItems = useMemo(() =>
    Array.from({ length: GAME.PLANET_COUNT }, (_, i): PlanetItem => {
      // 前 6 颗是近景大星球（保证视野中始终有巨物）
      const isNearGiant = i < 6
      return {
        position: new THREE.Vector3(
          (Math.random() - 0.5) * (isNearGiant ? 300 : GAME.TUNNEL_RADIUS * 1.2),
          (Math.random() - 0.5) * (isNearGiant ? 180 : GAME.TUNNEL_RADIUS),
          isNearGiant
            ? -15 - Math.random() * 1200   // 近的：z=-15 ~ -1215，大幅分散
            : -20 - Math.random() * GAME.SPAWN_DISTANCE  // 远的
        ),
        scale: isNearGiant
          ? 2.0 + Math.random() * 5.0   // 大星球：2.0~7.0
          : 0.5 + Math.random() * 2.5,  // 小星球：0.5~3.0
        rotSpeed: (Math.random() - 0.5) * 0.15,
        hue: Math.random(),
        hasRing: isNearGiant ? Math.random() > 0.25 : Math.random() > 0.6,
        ringTilt: (Math.random() - 0.5) * 1.0,
        ringRadius: isNearGiant
          ? 4.0 + Math.random() * 4.0
          : 2.5 + Math.random() * 2.0,
        planetType: Math.floor(Math.random() * 3),
        seed: Math.random() * 1000,
      }
    })
  , [])

  const planetMaterials = useMemo(() =>
    planetItems.map((item) => {
      const tex = createPlanetTexture(item.planetType, item.hue, item.seed)
      const baseColor = new THREE.Color().setHSL(item.hue, 0.4, 0.35)
      return new THREE.MeshStandardMaterial({
        map: tex,
        roughness: item.planetType === 1 ? 0.6 : 0.8,
        metalness: item.planetType === 0 ? 0.1 : 0.05,
        emissive: baseColor,
        emissiveIntensity: 0.5,
      })
    })
  , [planetItems])

  return (
    <>
      <Planets
        items={planetItems}
        materials={planetMaterials}
        playerPos={playerPos}
        zenLevel={zenLevel}
      />
      <PlanetRings
        planetItems={planetItems}
        playerPos={playerPos}
        zenLevel={zenLevel}
      />
      <Nebulae playerPos={playerPos} zenLevel={zenLevel} />
    </>
  )
}
