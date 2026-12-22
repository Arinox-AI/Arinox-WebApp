import { Component } from 'react'
import { reportError } from '../../lib/siteHealth'

/* The safety net: if something inside breaks, the visitor gets this screen instead
   of a blank page. `resetKey` (the address) clears it when they go somewhere else.
   Plain links and buttons only, so it works even when the router is what broke. */
export class ErrorBoundary extends Component {
  state = { broken: false, key: this.props.resetKey }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey === state.key ? null : { broken: false, key: props.resetKey }
  }

  componentDidCatch(error) {
    reportError(error, 'page')
  }

  render() {
    if (!this.state.broken) return this.props.children
    return (
      <div className="hm-dark">
        <section className="oops" role="alert">
          <h1>This page didn&apos;t load properly.</h1>
          <p>Reloading usually fixes it. If it doesn&apos;t, write to us and we&apos;ll help you directly.</p>
          <div>
            <button type="button" className="hm-btn hm-btn--ember" onClick={() => window.location.reload()}>Reload the page</button>
            <a className="hm-link" href="/">Go to the home page</a>
            <a className="hm-link" href="mailto:assist@arinox.ai">Email us</a>
          </div>
        </section>
      </div>
    )
  }
}
