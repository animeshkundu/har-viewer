import { useHarStore } from '../store/useHarStore'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { HeadersTab } from './tabs/HeadersTab'
import { ResponseTab } from './tabs/ResponseTab'
import { TimingsTab } from './tabs/TimingsTab'
import { QueryStringTab } from './tabs/QueryStringTab'
import { PostDataTab } from './tabs/PostDataTab'
import { RawJsonTab } from './tabs/RawJsonTab'

export function DetailPane() {
  const selectedEntry = useHarStore((state) => state.selectedEntry)

  if (!selectedEntry) {
    return (
      <Card className="p-12 text-center text-muted-foreground border-t">
        Select a request to view details
      </Card>
    )
  }

  const hasQueryString = selectedEntry.request.queryString.length > 0
  const hasPostData = selectedEntry.request.postData !== undefined

  return (
    <Card className="border-t rounded-none">
      <Tabs defaultValue="headers" className="w-full">
        <TabsList className="w-full justify-start rounded-none border-b bg-muted/30 p-0 h-auto">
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
          <TabsTrigger value="rawjson" className="rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
            Raw JSON
          </TabsTrigger>
        </TabsList>

        <div className="p-6">
          <TabsContent value="headers" className="mt-0">
            <HeadersTab entry={selectedEntry} />
          </TabsContent>

          <TabsContent value="response" className="mt-0">
            <ResponseTab entry={selectedEntry} />
          </TabsContent>

          <TabsContent value="timings" className="mt-0">
            <TimingsTab entry={selectedEntry} />
          </TabsContent>

          {hasQueryString && (
            <TabsContent value="querystring" className="mt-0">
              <QueryStringTab entry={selectedEntry} />
            </TabsContent>
          )}

          {hasPostData && (
            <TabsContent value="postdata" className="mt-0">
              <PostDataTab entry={selectedEntry} />
            </TabsContent>
          )}

          <TabsContent value="rawjson" className="mt-0">
            <RawJsonTab />
          </TabsContent>
        </div>
      </Tabs>
    </Card>
  )
}
