import { DashboardProvider } from './hooks/useDashboard'
import { Dashboard } from './components/Dashboard/Dashboard'
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <DashboardProvider>
        <Dashboard />
      </DashboardProvider>
    </ErrorBoundary>
  )
}

export default App
