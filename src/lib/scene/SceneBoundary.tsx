'use client'

import { Component, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  onError: (error: Error) => void
}

type State = { failed: boolean }

class SceneBoundary extends Component<Props, State> {
  override state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  override componentDidCatch(error: Error) {
    this.props.onError(error)
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}

export default SceneBoundary
