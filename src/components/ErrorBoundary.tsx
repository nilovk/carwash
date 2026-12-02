import { Component, type ReactNode } from "react"
import content from "@/data/content.en-IE.json"

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main id="main-content" tabIndex={-1}>
          <h1>{content.system.errorHeading}</h1>
          <p>{content.system.errorBody}</p>
          <button type="button" onClick={() => window.location.reload()}>
            {content.system.reloadCta}
          </button>
        </main>
      )
    }

    return this.props.children
  }
}
