import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { KeyValuePairTable } from '../KeyValuePairTable'
import { TimingsTab } from '../tabs/TimingsTab'
import { mockEntry } from '../../test/mocks/har-data'

describe('detail table semantics', () => {
  it('labels key-value columns for assistive technology', () => {
    render(<KeyValuePairTable data={[{ name: 'Content-Type', value: 'text/plain' }]} />)

    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'scope',
      'col'
    )
    expect(screen.getByRole('columnheader', { name: 'Value' })).toHaveAttribute(
      'scope',
      'col'
    )
  })

  it('labels timing columns for assistive technology', () => {
    render(<TimingsTab entry={mockEntry} />)

    expect(screen.getByRole('columnheader', { name: 'Phase' })).toHaveAttribute(
      'scope',
      'col'
    )
    expect(screen.getByRole('columnheader', { name: 'Duration' })).toHaveAttribute(
      'scope',
      'col'
    )
  })
})
