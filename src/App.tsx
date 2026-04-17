import { useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Scene } from './components/canvas/Scene'
import { StartScreen } from './components/ui/StartScreen'
import { ZenIndicator } from './components/ui/ZenIndicator'
import { useGameState } from './hooks/useGameState'
import { useZenState } from './hooks/useZenState'
import { useGravity } from './hooks/useGravity'

export default function App() {
  const gameState = useGameState()
  const zenState = useZenState()
  const gravity = useGravity()

  const handleStart = useCallback(() => {
    gameState.start()
    zenState.reset()
  }, [gameState, zenState])

  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ fov: 75, near: 0.1, far: 200, position: [0, 0, 5] }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <Scene
          gameState={gameState}
          zenState={zenState}
          gravity={gravity}
        />
      </Canvas>

      {gameState.status === 'idle' && (
        <StartScreen onStart={handleStart} />
      )}

      {gameState.status === 'playing' && (
        <ZenIndicator zenLevel={zenState.zenLevel} />
      )}
    </div>
  )
}
