import * as THREE from 'three'

export interface GameState {
  status: 'idle' | 'playing'
  zenLevel: number
  collected: number
  position: THREE.Vector3
  time: number
}

export interface GravityPointData {
  id: string
  position: THREE.Vector3
  createdAt: number
  strength: number
}

export interface CollectibleItem {
  id: string
  position: THREE.Vector3
  type: 'icosahedron' | 'octahedron' | 'tetrahedron'
  collected: boolean
  color: THREE.Color
}

export interface ZenColorStage {
  minLevel: number
  maxLevel: number
  background: THREE.Color
  ambient: THREE.Color
  geometry: THREE.Color
  particle: THREE.Color
  fog: THREE.Color
}
