// Zero-dependency Web Audio API synthesizer for tactile clicks, chimes, and ambient focus soundscapes

class SoundEngine {
  private ctx: AudioContext | null = null
  private ambientNode: AudioNode | null = null
  private ambientGain: GainNode | null = null
  private currentAmbient: 'off' | 'brown' | 'rain' | 'drone' = 'off'

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  // Crisp mechanical tactile key click
  playClick() {
    const ctx = this.getContext()
    if (!ctx) return
    try {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(140, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.04)

      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start()
      osc.stop(ctx.currentTime + 0.04)
    } catch {
      // Audio autoplay policy fallback
    }
  }

  // Subtle clean woodblock chime on task completion
  playComplete() {
    const ctx = this.getContext()
    if (!ctx) return
    try {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(587.33, now) // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12) // A5

      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 0.3)
    } catch {
      // Audio autoplay policy fallback
    }
  }

  // Stop currently playing ambient focus audio
  stopAmbient() {
    if (this.ambientGain && this.ctx) {
      try {
        this.ambientGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.5)
        setTimeout(() => {
          this.ambientNode?.disconnect()
          this.ambientGain?.disconnect()
          this.ambientNode = null
          this.ambientGain = null
        }, 500)
      } catch {
        this.ambientNode = null
        this.ambientGain = null
      }
    }
    this.currentAmbient = 'off'
  }

  // Pure synthesized ambient noise generator (Brown noise, Rain, 432Hz Drone)
  startAmbient(type: 'off' | 'brown' | 'rain' | 'drone') {
    if (type === this.currentAmbient) return
    this.stopAmbient()
    if (type === 'off') return

    const ctx = this.getContext()
    if (!ctx) return

    try {
      this.ambientGain = ctx.createGain()
      this.ambientGain.gain.setValueAtTime(0.001, ctx.currentTime)
      this.ambientGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 1.2)
      this.ambientGain.connect(ctx.destination)

      if (type === 'brown') {
        // Brown noise: integrates white noise for a warm, deep rumble
        const bufferSize = 2 * ctx.sampleRate
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const output = noiseBuffer.getChannelData(0)
        let lastOut = 0.0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          output[i] = (lastOut + 0.02 * white) / 1.02
          lastOut = output[i]
          output[i] *= 3.5 // boost volume
        }
        const whiteNoise = ctx.createBufferSource()
        whiteNoise.buffer = noiseBuffer
        whiteNoise.loop = true

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 400

        whiteNoise.connect(filter)
        filter.connect(this.ambientGain)
        whiteNoise.start()
        this.ambientNode = whiteNoise
      } else if (type === 'rain') {
        // Rain noise: pink noise + bandpass filter for atmospheric patter
        const bufferSize = 2 * ctx.sampleRate
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const output = noiseBuffer.getChannelData(0)
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          b0 = 0.99886 * b0 + white * 0.0555179
          b1 = 0.99332 * b1 + white * 0.0750759
          b2 = 0.96900 * b2 + white * 0.1538520
          b3 = 0.86650 * b3 + white * 0.3104856
          b4 = 0.55000 * b4 + white * 0.5329522
          b5 = -0.7616 * b5 - white * 0.0168980
          output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
          output[i] *= 0.11
          b6 = white * 0.115926
        }
        const rainSource = ctx.createBufferSource()
        rainSource.buffer = noiseBuffer
        rainSource.loop = true

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 850

        rainSource.connect(filter)
        filter.connect(this.ambientGain)
        rainSource.start()
        this.ambientNode = rainSource
      } else if (type === 'drone') {
        // Deep 432 Hz + 108 Hz meditative sine drone
        const osc1 = ctx.createOscillator()
        const osc2 = ctx.createOscillator()
        osc1.type = 'sine'
        osc1.frequency.value = 108 // fundamental sub
        osc2.type = 'sine'
        osc2.frequency.value = 216 // harmonic

        const merger = ctx.createGain()
        merger.gain.value = 0.5
        osc1.connect(merger)
        osc2.connect(merger)
        merger.connect(this.ambientGain)

        osc1.start()
        osc2.start()
        this.ambientNode = merger
      }

      this.currentAmbient = type
    } catch {
      this.currentAmbient = 'off'
    }
  }

  getCurrentAmbient() {
    return this.currentAmbient
  }
}

export const sound = new SoundEngine()
