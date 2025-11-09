```markdown
# Planning Guide

A 100% client-side web application for securely loading, parsing, and visualizing HTTP Archive (HAR) files for network debugging, with zero server-side processing to protect sensitive user data.

**Experience Qualities**:
1. **Secure** - Users must feel confident that their sensitive HAR data (containing cookies, passwords, PII) never leaves their browser
2. **Professional** - The interface should feel like a developer tool—clean, data-dense, and efficient for debugging workflows
3. **Performant** - Large HAR files with hundreds of requests must load and filter smoothly without UI lag

**Complexity Level**: Light Application (multiple features with basic state)
The app has several interconnected features (file upload, filtering, visualization, detail views) but maintains focused scope as a single-purpose debugging tool without user accounts or persistent storage.

## Essential Features

### File Ingestion
- **Functionality**: Accept HAR files via drag-and-drop or file picker
- **Purpose**: Provide frictionless entry point for loading network data
- **Trigger**: User drags .har file onto dropzone or clicks file selection button
- **Progression**: User lands on empty dropzone → drags/selects .har file → file validates → Web Worker parses JSON → main UI displays with full data
- **Success criteria**: Valid HAR files load within 2 seconds; invalid files show clear error message; no server upload occurs

### Security Warning Display
- **Functionality**: Prominent visual alert about HAR file sensitivity
- **Purpose**: Build user trust by transparently communicating client-only processing
- **Trigger**: Displays on initial landing page before file upload
- **Progression**: Warning visible on load → persists during file selection → reinforces privacy commitment
- **Success criteria**: Warning uses alert styling, contains "100% client-side" language, and is impossible to miss

### Request Statistics Summary
- **Functionality**: Display aggregate metrics from loaded HAR file
- **Purpose**: Provide immediate high-level performance overview
- **Trigger**: Automatically calculated after HAR file loads
- **Progression**: File parsed → statistics computed from all entries → displayed in header bar
- **Success criteria**: Shows total requests, transferred size, resource size, page load time, and DOMContentLoaded time with proper units

### Filterable Request Table
- **Functionality**: Sortable table of all network requests with key columns
- **Purpose**: Enable quick scanning and location of specific requests
- **Trigger**: Populated on file load; updates on filter changes
- **Progression**: Entries displayed → user applies resource type filter → list updates → user types search text → list narrows → user clicks row → detail pane opens
- **Success criteria**: Displays Name, Status, Method, Domain, Type, Size, Time; filters apply instantly; selected row highlights

### Waterfall Timeline Visualization
- **Functionality**: Color-coded timeline bars showing request timing phases
- **Purpose**: Visualize request sequencing and identify performance bottlenecks
- **Trigger**: Renders alongside request table when file loads
- **Progression**: Entry timings parsed → global start time calculated → each request rendered as segmented bar (DNS/Connect/SSL/Wait/Receive) → vertical markers show page events
- **Success criteria**: Bars align with table rows, use distinct colors per phase, scale proportionally to total duration

### Multi-Criteria Filtering
- **Functionality**: Filter by resource type, text search, and error status
- **Purpose**: Reduce noise and focus on relevant requests
- **Trigger**: User clicks resource type button, types in search box, or toggles errors-only
- **Progression**: Filter control interacted → Zustand state updates → filteredEntries recomputed → both table and waterfall re-render with subset
- **Success criteria**: All filters work independently and in combination; filters apply to both list and waterfall

### Request Detail Pane
- **Functionality**: Tabbed interface showing headers, response, timings, query params, post data
- **Purpose**: Deep inspection of individual request details
- **Trigger**: User clicks any row in request table
- **Progression**: Row clicked → selectedEntry state updates → detail pane populates → user switches tabs → relevant data displays
- **Success criteria**: All tabs render correct data; JSON responses display formatted and collapsible; switching tabs is instant

### Formatted JSON Response Viewer
- **Functionality**: Auto-detect JSON responses and render with collapsible tree
- **Purpose**: Make JSON payloads human-readable for debugging
- **Trigger**: User selects request with JSON content-type and opens Response tab
- **Progression**: Response tab opened → MIME type checked → JSON parsed → react-json-view renders interactive tree
- **Success criteria**: Valid JSON displays formatted; parse errors fall back to plain text; large objects are collapsible

### Raw HAR Inspection
- **Functionality**: View entire uploaded HAR file as collapsible JSON tree
- **Purpose**: Enable advanced debugging of HAR structure itself
- **Trigger**: User switches to "Raw JSON" tab in detail pane
- **Progression**: Raw JSON tab selected → full harData object passed to react-json-view → entire structure navigable
- **Success criteria**: Complete HAR object rendered; deeply nested structures collapsible; no data omitted

## Edge Case Handling
- **Invalid File Format**: Display error toast if file is not valid JSON or missing required HAR structure
- **Empty HAR Files**: Show "No requests found" message if log.entries array is empty
- **Missing Timing Data**: Default undefined/negative timings to 0 to prevent rendering errors
- **Large Files (>10MB)**: Web Worker prevents UI freeze; show loading indicator during parse
- **Non-JSON Responses**: Fallback to plain text display when response isn't valid JSON
- **SSL Timing Overlap**: Subtract SSL time from connect time per HAR spec to avoid double-counting

## Design Direction
The design should feel like a professional developer tool—serious, data-dense, and optimized for efficiency over playfulness. A minimal interface serves the debugging purpose by reducing visual noise and maximizing information density, allowing developers to quickly scan hundreds of requests.

## Color Selection
**Custom palette** - Using a technical, developer-focused scheme that prioritizes data clarity and visual hierarchy for dense information display.

- **Primary Color**: Deep navy blue (oklch(0.35 0.05 250)) communicates reliability and professionalism, used for header bar and primary actions
- **Secondary Colors**: Slate grays (oklch(0.55 0.01 250)) for table rows and secondary UI, maintaining neutral backdrop that doesn't compete with data
- **Accent Color**: Bright blue (oklch(0.60 0.15 240)) for interactive states and selected rows, providing clear affordance
- **Waterfall Timing Colors**: Distinct, semantically meaningful hues:
  - Blocked: Gray (oklch(0.65 0.01 250))
  - DNS: Green (oklch(0.65 0.15 140))
  - SSL: Cyan (oklch(0.65 0.12 200))
  - Connect: Blue (oklch(0.60 0.15 240))
  - Send: Purple (oklch(0.60 0.12 280))
  - Wait: Navy (oklch(0.45 0.10 250))
  - Receive: Red (oklch(0.60 0.18 25))

**Foreground/Background Pairings**:
- Background (White oklch(0.98 0 0)): Foreground text (oklch(0.20 0.01 250)) - Ratio 13.2:1 ✓
- Card (Light gray oklch(0.97 0 0)): Card text (oklch(0.20 0.01 250)) - Ratio 12.8:1 ✓
- Primary (Navy oklch(0.35 0.05 250)): White text (oklch(0.98 0 0)) - Ratio 8.1:1 ✓
- Secondary (Slate oklch(0.55 0.01 250)): Dark text (oklch(0.20 0.01 250)) - Ratio 4.6:1 ✓
- Accent (Bright blue oklch(0.60 0.15 240)): White text (oklch(0.98 0 0)) - Ratio 5.2:1 ✓
- Muted (Light slate oklch(0.94 0 0)): Muted text (oklch(0.50 0.01 250)) - Ratio 5.1:1 ✓

## Font Selection
Use system font stack prioritizing SF Pro and Segoe UI for native developer tool feel, paired with SF Mono for monospaced data display—both align with professional IDE and DevTools aesthetics.

**Typographic Hierarchy**:
- H1 (App Header): System UI Semibold/20px/tight tracking - bold presence without excessive size
- H2 (Section Headers): System UI Medium/16px/normal - clear hierarchy for stats and controls
- Body (Table Data): System UI Regular/14px/comfortable line-height - optimized for dense tabular scanning
- Code (Headers, JSON): SF Mono Regular/13px/1.5 line-height - ensures readability for technical content
- Small (Metadata): System UI Regular/12px/muted color - de-emphasizes secondary information

## Animations
Animations should be functional and near-invisible—used only to clarify state changes and guide attention during filter updates or row selection, avoiding any playful flourishes that would feel out of place in a debugging tool.

**Purposeful Meaning**: Subtle transitions communicate "data is updating" (filter fade) and "this is now selected" (highlight slide), reinforcing the application's responsiveness without drawing attention away from the data itself.

**Hierarchy of Movement**: 
- High priority: Row selection highlight (150ms) - immediate feedback for primary interaction
- Medium priority: Filter/table updates (200ms fade) - confirms data refresh
- Low priority: Tab switching (100ms) - barely perceptible polish
- No animation: Waterfall bars, statistics - instant display prioritizes performance perception

## Component Selection

**Components**:
- **Table**: Custom component (not shadcn Table) for precise control over waterfall alignment and row selection state
- **Tabs**: Shadcn Tabs for detail pane with clean aesthetic and keyboard navigation
- **Button**: Shadcn Button with 'ghost' and 'outline' variants for filter toggles
- **Input**: Shadcn Input for search box with clear affordance
- **Checkbox**: Shadcn Checkbox for "Errors Only" toggle
- **Badge**: Shadcn Badge for status codes (200=green, 4xx/5xx=red)
- **Card**: Shadcn Card for dropzone and detail pane containers
- **Alert**: Shadcn Alert for security warning with destructive/warning variant

**Customizations**:
- **Waterfall Bar Component**: Custom flex-based component using CSS `flex-basis` for proportional segment rendering
- **Dropzone Overlay**: Custom component wrapping react-dropzone with dashed border and hover state
- **Key-Value Table**: Reusable component for rendering header/param pairs with zebra striping

**States**:
- Buttons: Ghost state for unselected filters, solid primary for active filter, subtle hover with background shift
- Input: Border highlight on focus, clear button appears on text entry
- Table rows: Hover with slight background tint, selected row with accent border and background
- Dropzone: Dashed border at rest, solid border with accent tint on drag-over

**Icon Selection**:
- Upload: `UploadSimple` for file selection button
- Search: `MagnifyingGlass` for search input
- Clear: `X` for clearing search/filters
- Warning: `Warning` for security alert
- Refresh: `ArrowClockwise` for "Load New File"

**Spacing**:
- Container padding: `p-6` for main layout areas
- Component gaps: `gap-4` between major sections, `gap-2` for filter buttons
- Table cell padding: `px-4 py-2` for comfortable data density
- Detail pane: `p-6` for content, `gap-6` between sections

**Mobile**:
- Table: Horizontal scroll container for table, sticky first column (Name)
- Waterfall: Hide on mobile (<768px), show "View Waterfall" toggle to expand full-width
- Filters: Stack vertically, full-width buttons
- Detail pane: Full-screen overlay with close button on mobile
- Stats: Stack into 2x2 grid on small screens

## Testing & Quality Assurance

**Testing Strategy**: Comprehensive test coverage (90%+) ensures reliability and enables confident refactoring of this data-processing tool.

**Coverage Requirements**:
- **Unit Tests** (90%+ coverage): All utility functions (filterUtils, statisticsUtils, timingUtils) and state management (useHarStore)
- **Component Tests** (90%+ coverage): All React components testing rendering, user interactions, and state integration
- **Integration Tests** (95%+ coverage): Complete user workflows from file upload through filtering to detail inspection
- **Edge Case Tests**: Invalid HAR files, empty data, missing fields, negative values, large datasets

**CI/CD Pipeline**:
- **Continuous Integration**: GitHub Actions workflow runs on all pushes and pull requests
  - Linting (ESLint)
  - Type checking (TypeScript)
  - Unit & integration tests (Vitest)
  - Coverage reporting (enforces 90% threshold)
  - Production build validation
- **Continuous Deployment**: Automated deployment to GitHub Pages on main branch
  - Build artifacts uploaded
  - GitHub Pages configured
  - Accessible at repository GitHub Pages URL

**Test Tools**:
- **Vitest**: Fast unit test runner with native ESM and TypeScript support
- **React Testing Library**: Component testing focused on user behavior
- **Coverage**: v8 provider generating HTML, LCOV, and JSON reports
- **Mocking**: Vi for mocking store, workers, and external dependencies

**Quality Gates**:
- All tests must pass before merge
- Coverage must meet 90% threshold
- Linting must pass with zero errors
- Build must complete successfully

## Conclusion

The design and implementation prioritize secure, performant, and professional tooling for developers needing to inspect HAR files in their browser.

```
