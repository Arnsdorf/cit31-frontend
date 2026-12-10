import { Component, type ReactNode } from 'react'
import Alert from 'react-bootstrap/Alert'
import Container from 'react-bootstrap/Container'

export default class AppErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container as="main" fluid className="p-4">
          <Alert variant="danger">
            Siden kunne ikke vises. Prøv at genindlæse den.
          </Alert>
        </Container>
      )
    }

    return this.props.children
  }
}
