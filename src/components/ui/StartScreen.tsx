interface StartScreenProps {
  onStart: () => void
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
      <div
        className="text-center cursor-pointer select-none"
        onClick={onStart}
      >
        <h1 className="text-6xl font-extralight text-white/80 tracking-[0.3em] mb-6">
          浮光
        </h1>
        <p className="text-lg text-white/40 tracking-[0.5em] mb-12">
          ZEN
        </p>
        <div className="w-16 h-[1px] bg-white/20 mx-auto mb-12" />
        <p className="text-sm text-white/30 animate-pulse tracking-widest">
          点击任意处开始
        </p>
      </div>

      <div className="absolute bottom-8 text-white/20 text-xs tracking-wider">
        点击空间引导光点 · 靠近发光体收集
      </div>
    </div>
  )
}
