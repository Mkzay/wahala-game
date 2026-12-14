import { Link } from 'react-router-dom'
import { DashboardNavBar } from './DashboardNavBar'
import { Icon } from './Icon'

interface FeatureComingSoonProps {
  scene: 'History' | 'Leaderboard'
  title: string
  description: string
  illustration: string
}

export function FeatureComingSoon({ scene, title, description, illustration }: FeatureComingSoonProps) {
  return <div data-scene={scene} className="mh-scene min-h-screen flex flex-col">
    <DashboardNavBar />
    <main className="feature-soon">
      <section className="mh-paper feature-soon-panel" aria-labelledby="feature-title">
        <img src={illustration} alt="" width="360" height="240" />
        <p className="feature-soon-badge">Coming soon</p>
        <h1 id="feature-title">{title}</h1>
        <p>{description}</p>
        <Link to="/rooms" className="mh-btn"><Icon name="play" />Find a table</Link>
      </section>
    </main>
  </div>
}
