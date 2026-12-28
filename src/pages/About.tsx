import { numberToWords, RULESETS } from '../numbers/numberToWords'
import './Pages.css'

const EXAMPLES = [21, 342, 47_000, 2_000_000]
const LONG_NUMBER = 777_777
const LONG_WORD = numberToWords(LONG_NUMBER, RULESETS.german)
const PLANNED = [
  'Play live against friends',
  'Daily leaderboard',
  'Build and share your own decks',
  'Game history and personal bests',
  'Endless mode',
  'Audio-only mode',
]

export function About() {
  return (
    <div className="about">
      <h1>About Num Decode</h1>
      <div className="two-columns">
        <div>
          <section>
            <h2>The story</h2>
            <p>
              I watched “Zahlen schreiben” on the German show <i>Schlag den Star</i> and got
              completely confused.
            </p>
            <p>
              German numbers are crazy long. {LONG_NUMBER.toLocaleString('en')} is a single word with{' '}
              {LONG_WORD.length} letters:
            </p>
            <p className="long-word" lang="de">
              {LONG_WORD}
            </p>
            <p>
              And you say the ones before the tens, so you can’t even type it in the order you read it.
              If numbers are this complicated, why not just change the rules for how they’re written? I
              still don’t understand.
            </p>
            <p>Until someone changes them, I built a place to practice.</p>
            <p className="note">Num Decode is unofficial and not connected to the show.</p>
          </section>
          <section>
            <h2>Coming soon</h2>
            <ul className="planned">
              {PLANNED.map((feature) => (
                <li key={feature} className="later">
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section>
          <h2>How German numbers are formed</h2>
          <p>Ones come before tens, joined by “und”. Below a million, everything is one word.</p>
          <ul className="examples">
            {EXAMPLES.map((value) => (
              <li key={value}>
                <b lang="de">{numberToWords(value, RULESETS.german)}</b>
                <span>{value.toLocaleString('en')}</span>
              </li>
            ))}
          </ul>
          <p className="note">
            Millions are the exception: <span lang="de">Million</span> stands apart, with spaces.
          </p>
        </section>
      </div>
    </div>
  )
}
