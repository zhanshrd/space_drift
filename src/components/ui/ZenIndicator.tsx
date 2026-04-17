import { useMemo } from 'react'
import * as THREE from 'three'

interface ZenIndicatorProps {
  zenLevel: React.MutableRefObject<number>
}

export function ZenIndicator({ zenLevel }: ZenIndicatorProps) {
  const level = zenLevel.current
  const hue = (level / 100) * 0.3 + 0.55
  const color = useMemo(() => {
    const c = new THREE.Color().setHSL(hue, 0.6, 0.6)
    return `#${c.getHexString()}`
  }, [hue])

  const glowOpacity = 0.1 + (level / 100) * 0.3
  const glowSize = 100 + (level / 100) * 200
  const alphaHex = Math.round(glowOpacity * 255).toString(16).padStart(2, '0')

  return (
    <div
      className="fixed pointer-events-none rounded-full blur-3xl"
      style={{
        width: glowSize,
        height: glowSize,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: `radial-gradient(circle, ${color}${alphaHex} 0%, transparent 70%)`,
      }}
    />
  )
}
