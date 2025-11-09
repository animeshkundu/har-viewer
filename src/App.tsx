import { Toaster } from '@/components/ui/sonner'
import { useHarStore } from './store/useHarStore'
import { HomePage } from './pages/HomePage'
import { HarViewerPage } from './pages/HarViewerPage'

function App() {
  const isLoaded = useHarStore((state) => state.isLoaded)

  return (
    <>
      {isLoaded ? <HarViewerPage /> : <HomePage />}
      <Toaster />
    </>
  )
}

export default App