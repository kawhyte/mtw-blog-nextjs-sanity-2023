import { reportError } from 'lib/trackErrors'
import { Component, type ReactNode } from 'react'

/**
 * Reports errors thrown while a page renders, then passes them on so Next.js
 * still shows the 500 page. React hands these to the nearest boundary instead
 * of the window, so the listeners in instrumentation-client.ts miss them.
 */
export default class ErrorReporter extends Component<{ children: ReactNode }> {
  componentDidCatch(error: Error) {
    reportError(error)
    throw error
  }

  render() {
    return this.props.children
  }
}
