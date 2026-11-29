import { FaArrowRight, FaPlay } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import { APP_CONFIG } from '../../config'
import { docsPagePath, findDocsPage } from './docsNav'

const SLUG = 'the-overlap'

// The breakdown on the docs home, to show what a finished clip looks like. The still is a frame of its video,
// rendered by `npm run render:overlap-still` in video/.
export default function DocsHomeFeature() {
  return (
    <section className="docs-feature-section">
      <h2 className="docs-feature-heading">See what you can make</h2>
      <Link to={docsPagePath(SLUG)} className="docs-feature">
        <span className="docs-feature-still">
          <img src="/docs-media/breakdown-overlap.jpg" alt="" width={1280} height={720} />
          <span className="docs-feature-play" aria-hidden="true">
            <FaPlay />
          </span>
          <span className="docs-feature-length" aria-hidden="true">
            2:21
          </span>
        </span>
        <span className="docs-feature-text">
          <span className="docs-feature-title">{findDocsPage('user', SLUG)?.title}</span>
          <span className="docs-card-blurb">
            Two full-backs make the same run. One ends in a goal, the other goes backwards. See why, in a clip made with{' '}
            {APP_CONFIG.brand.title}.
          </span>
          <span className="docs-feature-more">
            Watch the breakdown <FaArrowRight aria-hidden="true" />
          </span>
        </span>
      </Link>
    </section>
  )
}
