import * as THREE from 'three'
import type { ZenColorStage } from '../types/game'

const STAGES: ZenColorStage[] = [
  {
    minLevel: 0,
    maxLevel: 20,
    background: new THREE.Color('#050510'),
    ambient: new THREE.Color('#1a1a3e'),
    geometry: new THREE.Color('#4466aa'),
    particle: new THREE.Color('#6688cc'),
    fog: new THREE.Color('#050510'),
  },
  {
    minLevel: 20,
    maxLevel: 40,
    background: new THREE.Color('#0a0a20'),
    ambient: new THREE.Color('#2a2a5e'),
    geometry: new THREE.Color('#5577cc'),
    particle: new THREE.Color('#7799ee'),
    fog: new THREE.Color('#0a0a20'),
  },
  {
    minLevel: 40,
    maxLevel: 60,
    background: new THREE.Color('#0f0820'),
    ambient: new THREE.Color('#4a2a6e'),
    geometry: new THREE.Color('#8855cc'),
    particle: new THREE.Color('#aa77ee'),
    fog: new THREE.Color('#0f0820'),
  },
  {
    minLevel: 60,
    maxLevel: 80,
    background: new THREE.Color('#1a0a10'),
    ambient: new THREE.Color('#6e3a3e'),
    geometry: new THREE.Color('#cc7744'),
    particle: new THREE.Color('#ee9966'),
    fog: new THREE.Color('#1a0a10'),
  },
  {
    minLevel: 80,
    maxLevel: 100,
    background: new THREE.Color('#100a15'),
    ambient: new THREE.Color('#5e4a6e'),
    geometry: new THREE.Color('#cc55aa'),
    particle: new THREE.Color('#ee77cc'),
    fog: new THREE.Color('#100a15'),
  },
]

function lerpColor(a: THREE.Color, b: THREE.Color, t: number): THREE.Color {
  return a.clone().lerp(b, t)
}

export function getColorsForZenLevel(zenLevel: number) {
  const clamped = Math.max(0, Math.min(100, zenLevel))
  const stageIdx = Math.min(
    STAGES.length - 2,
    Math.floor((clamped / 100) * (STAGES.length - 1))
  )
  const stage = STAGES[stageIdx]
  const nextStage = STAGES[stageIdx + 1]
  const rangeSize = stage.maxLevel - stage.minLevel
  const t = rangeSize > 0 ? (clamped - stage.minLevel) / rangeSize : 0

  return {
    background: lerpColor(stage.background, nextStage.background, t),
    ambient: lerpColor(stage.ambient, nextStage.ambient, t),
    geometry: lerpColor(stage.geometry, nextStage.geometry, t),
    particle: lerpColor(stage.particle, nextStage.particle, t),
    fog: lerpColor(stage.fog, nextStage.fog, t),
  }
}

export { STAGES }
