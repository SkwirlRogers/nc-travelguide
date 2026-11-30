import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './welcome-patch.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unknown rendering error' }
  }

  componentDidCatch(error, info) {
    console.error('[NC Travel Guide] Application rendering failed:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="boot-recovery" role="alert">
          <p className="boot-recovery-kicker">North Carolina Travel Guide</p>
          <h1>We’re having trouble loading the interactive guide.</h1>
          <p>The travel information is still available below. Try reloading, or continue with the accessible county, region, and history links.</p>
          <details><summary>Technical diagnostic</summary><code>{this.state.errorMessage}</code></details>
          <nav aria-label="Accessible site sections">
            <a href="/">Home</a>
            <a href="/counties">All 100 counties</a>
            <a href="/regions">Regions</a>
            <a href="/history">History &amp; heritage</a>
            <a href="/travel-ideas">Travel ideas</a>
            <a href="/experiences">Attractions, stays &amp; dining</a>
          </nav>
          <button type="button" onClick={() => window.location.reload()}>Reload interactive guide</button>
        </main>
      )
    }
    return this.props.children
  }
}

const rootElement = document.getElementById('root')
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </StrictMode>,
  )
}
