import AppErrorBoundary from './components/AppErrorBoundary'
import HomePage from './pages/HomePage'

function App() {
  return (
    <AppErrorBoundary>
      <HomePage />
    </AppErrorBoundary>
  )
}

export default App
