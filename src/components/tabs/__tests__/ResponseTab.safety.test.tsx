import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ResponseTab } from '../../tabs/ResponseTab'
import { mockEntry } from '../../../test/mocks/har-data'

vi.mock('@uiw/react-json-view', () => ({
  default: () => null,
}))

it('renders script-bearing SVG as inert source', () => {
  const entry = {
    ...mockEntry,
    response: {
      ...mockEntry.response,
      content: {
        size: 100,
        mimeType: 'image/svg+xml',
        text: '<svg><script>window.svgExecuted = true</script><circle /></svg>',
      },
    },
  }

  const { container } = render(<ResponseTab entry={entry} />)

  expect(screen.getByText(/SVG is shown as inert source/i)).toBeInTheDocument()
  expect(screen.getByText(/window\.svgExecuted = true/i)).toBeInTheDocument()
  expect(container.querySelector('script')).not.toBeInTheDocument()
  expect(container.querySelector('iframe, object, embed')).not.toBeInTheDocument()
  expect(container.querySelector('circle')).not.toBeInTheDocument()
  expect(window).not.toHaveProperty('svgExecuted')
})
