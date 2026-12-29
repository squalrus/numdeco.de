import { readSetting, saveSetting } from '../settings/storage'

export type Sound = 'key' | 'right' | 'wrong' | 'end'

interface Tone {
  hertz: number
  /** Seconds from the start of the sound. */
  at: number
  seconds: number
  shape: OscillatorType
  volume: number
}

/** Made in the browser, so there are no audio files to load. */
const SOUNDS: Record<Sound, readonly Tone[]> = {
  key: [{ hertz: 520, at: 0, seconds: 0.03, shape: 'triangle', volume: 0.08 }],
  right: [
    { hertz: 660, at: 0, seconds: 0.08, shape: 'sine', volume: 0.14 },
    { hertz: 990, at: 0.07, seconds: 0.13, shape: 'sine', volume: 0.14 },
  ],
  wrong: [{ hertz: 160, at: 0, seconds: 0.2, shape: 'square', volume: 0.06 }],
  end: [
    { hertz: 523, at: 0.12, seconds: 0.12, shape: 'triangle', volume: 0.14 },
    { hertz: 659, at: 0.24, seconds: 0.12, shape: 'triangle', volume: 0.14 },
    { hertz: 784, at: 0.36, seconds: 0.3, shape: 'triangle', volume: 0.14 },
  ],
}

const SOUND_KEY = 'sound'

let context: AudioContext | undefined

export function isSoundOn(): boolean {
  return readSetting(SOUND_KEY) !== 'off'
}

export function saveSoundOn(on: boolean): void {
  saveSetting(SOUND_KEY, on ? 'on' : 'off')
}

/** Plays a sound unless the player turned sound off. The game never depends on it working. */
export function playSound(sound: Sound): void {
  if (!isSoundOn() || typeof AudioContext === 'undefined') return
  try {
    // Browsers only allow sound after a press, so this waits for the first one.
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
    for (const tone of SOUNDS[sound]) playTone(context, tone)
  } catch {
    // No audio device, for example.
  }
}

function playTone(context: AudioContext, { hertz, at, seconds, shape, volume }: Tone): void {
  const start = context.currentTime + at
  const oscillator = new OscillatorNode(context, { type: shape, frequency: hertz })
  const gain = new GainNode(context, { gain: 0 })
  // Fading in and out avoids clicks.
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.005)
  gain.gain.linearRampToValueAtTime(0, start + seconds)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + seconds)
}
