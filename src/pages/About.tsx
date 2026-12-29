import { Fragment } from 'react'
import { numberToWords, RULESETS } from '../numbers/numberToWords'
import { MODE_IDS } from '../game/modes'
import { useText } from '../text/text'
import './Pages.css'

const EXAMPLES = [21, 342, 47_000, 2_000_000]
const LONG_NUMBER = 777_777
const LONG_WORD = numberToWords(LONG_NUMBER, RULESETS.german)

export function About() {
  const t = useText()
  return (
    <div className="about">
      <h1>{t.about.title}</h1>
      <p>{t.about.intro}</p>
      <div className="two-columns">
        <div>
          <section>
            <h2>{t.about.howToPlay}</h2>
            <ol>
              {t.about.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>{t.about.languages}</p>
          </section>
          <section>
            <h2>{t.about.modes}</h2>
            <dl>
              <dt>{t.dailyDeck}</dt>
              <dd>{t.about.dailyDeck}</dd>
              {MODE_IDS.map((id) => (
                <Fragment key={id}>
                  <dt>{t.modes[id]}</dt>
                  <dd>{t.about.modeHelp[id]}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
          <section>
            <h2>{t.comingSoon}</h2>
            <ul className="planned">
              {t.about.planned.map((feature) => (
                <li key={feature} className="later">
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div>
          <section>
            <h2>{t.about.formed}</h2>
            <p>{t.about.rules}</p>
            <ul className="examples">
              {EXAMPLES.map((value) => (
                <li key={value}>
                  <b lang="de">{numberToWords(value, RULESETS.german)}</b>
                  <span>{value.toLocaleString(t.locale)}</span>
                </li>
              ))}
            </ul>
            <p className="note">
              {t.about.millions[0]}
              <span lang="de">Million</span>
              {t.about.millions[1]}
            </p>
          </section>
          <section>
            <h2>{t.about.story}</h2>
            <p>
              {t.about.show[0]}
              <i lang="de">Schlag den Star</i>
              {t.about.show[1]}
            </p>
            <p>{t.about.long(LONG_NUMBER.toLocaleString(t.locale), LONG_WORD.length)}</p>
            <p className="long-word" lang="de">
              {LONG_WORD}
            </p>
            <p>{t.about.order}</p>
            <p>{t.about.built}</p>
            <p className="note">{t.about.unofficial}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
