import { formatDay } from '../daily/daily'
import { useToday } from '../daily/useToday'
import { useText } from '../text/text'
import './Pages.css'

const EMAIL = 'games@squalr.us'
/** Change this whenever the page's meaning changes. */
const UPDATED = '2026-12-31'
const POLICIES = {
  netlify: 'https://www.netlify.com/privacy/',
  cloudflare: 'https://www.cloudflare.com/privacypolicy/',
  github: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
}

/** What happens to visitors' data. Keep it true: update it when the site stores or sends anything new. */
export function Privacy() {
  const t = useText()
  const today = useToday()
  const { privacy } = t
  const email = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
  return (
    <div className="about privacy">
      <h1>{privacy.title}</h1>
      <p>{privacy.summary}</p>
      <section>
        <h2>{privacy.who}</h2>
        <p>
          {privacy.publisher[0]}
          <b>Squalrus Games</b>
          {privacy.publisher[1]}
          {email}
          {privacy.publisher[2]}
        </p>
      </section>
      <section>
        <h2>{privacy.hosting}</h2>
        <p>{privacy.netlify}</p>
        <p>{privacy.links}</p>
        <p>
          <a href={POLICIES.netlify} hrefLang="en">
            {privacy.netlifyPolicy}
          </a>
        </p>
      </section>
      <section>
        <h2>{privacy.stars}</h2>
        <p>{privacy.github}</p>
        <p>
          <a href={POLICIES.github} hrefLang="en">
            {privacy.githubPolicy}
          </a>
        </p>
      </section>
      <section>
        <h2>{privacy.live}</h2>
        <p>{privacy.cloudflare}</p>
        <p>{privacy.lobbies}</p>
        <p>
          <a href={POLICIES.cloudflare} hrefLang="en">
            {privacy.cloudflarePolicy}
          </a>
        </p>
      </section>
      <section>
        <h2>{privacy.usage}</h2>
        <p>{privacy.counted}</p>
        <p>{privacy.notCounted}</p>
      </section>
      <section>
        <h2>{privacy.published}</h2>
        <p>{privacy.publishing}</p>
        <p>{privacy.deckCounts}</p>
        <p>{privacy.likedDecks}</p>
        <p>{privacy.dayLikes}</p>
        <p>{privacy.recentLikes}</p>
        <p>{privacy.resending}</p>
      </section>
      <section>
        <h2>{privacy.browser}</h2>
        <p>{privacy.saved}</p>
        <ul className="list">
          {privacy.savedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{privacy.clear}</p>
      </section>
      <section>
        <h2>{privacy.emails}</h2>
        <p>{privacy.emailUse}</p>
      </section>
      <section>
        <h2>{privacy.basis}</h2>
        <p>{privacy.legalBasis}</p>
        <p>{privacy.transfer}</p>
      </section>
      <section>
        <h2>{privacy.rights}</h2>
        <p>{privacy.rightsList}</p>
        <p>
          {privacy.useRights[0]}
          {email}
          {privacy.useRights[1]}
        </p>
      </section>
      <p className="note">{privacy.updated(formatDay(t, UPDATED, today))}</p>
    </div>
  )
}
