import { render, screen } from '@testing-library/react'
import { NODE_KINDS } from '@/types/graph'
import { NodeShape } from './NodeShape'

describe('NodeShape', () => {
  it.each(NODE_KINDS)('%s için erişilebilir bir şekil gösterir', (kind) => {
    render(<NodeShape kind={kind} title={`tür ${kind}`} />)
    expect(screen.getByRole('img', { name: `tür ${kind}` })).toBeInTheDocument()
  })
})
