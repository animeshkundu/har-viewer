import { useEffect } from 'react'
import { useHarStore } from '../store/useHarStore'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from '@phosphor-icons/react'
import { HeadersTab } from './tabs/HeadersTab'
import { ResponseTab } from './tabs/ResponseTab'
import { TimingsTab } from './tabs/TimingsTab'
import { QueryStringTab } from './tabs/QueryStringTab'
import { PostDataTab } from './tabs/PostDataTab'
import { RawJsonTab } from './tabs/RawJsonTab'
import { CookiesTab } from './tabs/CookiesTab'

export function DetailPane() {
  const selectedEntry = useHarStore((state) => state.selectedEntry)
  const setSelectedEntry = useHarStore((state) => state.setSelectedEntry)

  useEffect(() => {
    if (!selectedEntry) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedEntry(null)
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [selectedEntry, setSelectedEntry])

  if (!selectedEntry) {
    return (
      <Card
        id="har-detail-pane"
        tabIndex={-1}
        className="flex flex-1 items-center justify-center border-t p-12 text-center text-muted-foreground focus:outline-none"
      >
        Select a request to view details
      </Card>
    )
  }

  const hasQueryString = selectedEntry.request.queryString.length > 0
  const hasPostData = selectedEntry.request.postData !== undefined

  return (
    <Card
      id="har-detail-pane"
      tabIndex={-1}
      className="flex h-full flex-1 flex-col rounded-none border-t focus:outline-none"
    >
      <Tabs
        key={selectedEntry._id ?? selectedEntry.request.url}
        defaultValue="headers"
        className="w-full flex flex-col h-full"
      >
        <div className="flex min-w-0 items-center border-b bg-muted/30">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to requests"
            onClick={() => setSelectedEntry(null)}
            className="h-10 w-10 shrink-0 rounded-none"
          >
            <ArrowLeft size={20} />
          </Button>
          <TabsList className="h-auto min-w-0 flex-1 justify-start overflow-x-auto rounded-none border-none bg-transparent p-0">
            <TabsTrigger value="headers" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Headers
            </TabsTrigger>
            <TabsTrigger value="response" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Response
            </TabsTrigger>
            <TabsTrigger value="timings" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Timings
            </TabsTrigger>
            {hasQueryString && (
              <TabsTrigger value="querystring" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Query String
              </TabsTrigger>
            )}
            {hasPostData && (
              <TabsTrigger value="postdata" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Post Data
              </TabsTrigger>
            )}
            <TabsTrigger value="cookies" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Cookies
            </TabsTrigger>
            <TabsTrigger value="rawjson" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
              Raw JSON
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto p-6">
          <TabsContent value="headers" className="mt-0 h-full">
            <HeadersTab entry={selectedEntry} />
          </TabsContent>

          <TabsContent value="response" className="mt-0 h-full">
            <ResponseTab entry={selectedEntry} />
          </TabsContent>

          <TabsContent value="timings" className="mt-0 h-full">
            <TimingsTab entry={selectedEntry} />
          </TabsContent>

          {hasQueryString && (
            <TabsContent value="querystring" className="mt-0 h-full">
              <QueryStringTab entry={selectedEntry} />
            </TabsContent>
          )}

          {hasPostData && (
            <TabsContent value="postdata" className="mt-0 h-full">
              <PostDataTab entry={selectedEntry} />
            </TabsContent>
          )}
          <TabsContent value="cookies" className="mt-0 h-full">
            <CookiesTab entry={selectedEntry} />
          </TabsContent>

          <TabsContent value="rawjson" className="mt-0 h-full">
            <RawJsonTab entry={selectedEntry} />
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  )
}
