import { useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../../config'
import { DOCS_HOME_PATH, docsPagePath } from '../Docs/docsNav'
import FeatureShowcase from './FeatureShowcase'
import IntroVideoDialog, { IntroVideoPreview } from './IntroVideo'
import './LandingPage.css'

type LandingPageProps = {
  onChooseMatch: () => void
}

export default function LandingPage({ onChooseMatch }: LandingPageProps) {
  const [introOpen, setIntroOpen] = useState(false)

  return (
    <div className="landing">
      <div className="landing-top">
        <div className="landing-main">
          {/* The hero on the left; on the right, the intro video, paused until clicked */}
          <div className="landing-body">
            <section className="landing-intro">
              <h1 className="landing-headline">Turn Match Data Into Tactical Stories.</h1>
              <p className="landing-lede">
                You've watched analysts break down the big moments at half-time.{' '}
                <strong className="landing-lede-hook">Now it's your turn:</strong>{' '}
                {APP_CONFIG.brand.title} puts the play back on the pitch, shows you what the data says, and hands you
                the pen.
              </p>
              <div className="landing-actions">
                <button type="button" className="landing-cta" onClick={onChooseMatch}>
                  Try Now
                </button>
                <Link className="landing-cta landing-cta-secondary" to={DOCS_HOME_PATH} target="_blank" rel="noopener">
                  Read the Docs
                </Link>
              </div>
            </section>
            <IntroVideoPreview onOpen={() => setIntroOpen(true)} />
          </div>
        </div>
      </div>

      <section className="landing-section">
        <h2 className="landing-heading">Powered by match data</h2>
        <p className="landing-text">
          Companies like SkillCorner, Hudl, Second Spectrum and Metrica Sports convert raw match footage into tracking
          and event data: rows and rows of where every player was and what they did. {APP_CONFIG.brand.title} turns data
          like this back into a match you can replay, explore and draw on, so you don't have to touch a single row of it.
        </p>
        <p className="landing-text">
          Start with 20 A-League matches from{' '}
          <a href="https://github.com/SkillCorner/opendata" target="_blank" rel="noopener">
            SkillCorner's open data
          </a>
          . Want a different match?{' '}
          <a href={APP_CONFIG.contact.requestMatchUrl} target="_blank" rel="noopener">
            Request it
          </a>
          . Have your club's own data?{' '}
          <a href={APP_CONFIG.contact.getInTouchUrl} target="_blank" rel="noopener">
            Let's talk
          </a>
          .
        </p>
      </section>

      <FeatureShowcase />

      <section className="landing-section">
        <h2 className="landing-heading">See what you can make</h2>
        <p className="landing-text landing-closing-text">
          Two full-backs make the same run. One ends in a goal, the other goes backwards. Here's why.
        </p>
        <Link
          className="landing-cta landing-cta-secondary"
          to={docsPagePath('the-overlap')}
          target="_blank"
          rel="noopener"
        >
          Watch the Breakdown
        </Link>
      </section>

      <IntroVideoDialog open={introOpen} onClose={() => setIntroOpen(false)} />
    </div>
  )
}
