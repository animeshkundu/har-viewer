import { HeaderBar } from '../components/HeaderBar'
import { SummaryStats } from '../components/SummaryStats'
import { PerformanceInsights } from '../components/PerformanceInsights'
import { RequestListView } from '../components/RequestListView'
import { DetailPane } from '../components/DetailPane'

export function HarViewerPage() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <HeaderBar />
      <SummaryStats />
      <PerformanceInsights />
      <div className="flex-1 flex flex-col overflow-hidden">
        <RequestListView />
        <DetailPane />
      </div>
    </div>
  )
}
