import { FilterControls } from './FilterControls'
import { RequestListTable } from './RequestListTable'

export function RequestListView() {
  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <FilterControls />
      <RequestListTable />
    </div>
  )
}
