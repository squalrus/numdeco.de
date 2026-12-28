import { MODE_IDS, MODES, type ModeId } from './modes'

interface StartScreenProps {
  /** The mode that Enter starts. */
  preferred: ModeId
  onStart: (id: ModeId) => void
  onIntro: () => void
}

export function StartScreen({ preferred, onStart, onIntro }: StartScreenProps) {
  return (
    <>
      <p>Read the number. Type the digits.</p>
      <div className="modes">
        {MODE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="big-button"
            autoFocus={id === preferred}
            onClick={() => onStart(id)}
          >
            {MODES[id].name}
          </button>
        ))}
      </div>
      <button type="button" className="quiet-button" onClick={onIntro}>
        How it works
      </button>
    </>
  )
}
