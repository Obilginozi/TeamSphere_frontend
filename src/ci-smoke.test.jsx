import { describe, it, expect } from 'vitest'

describe('ci smoke', () => {
  it('runs the test runner', () => {
    expect(1 + 1).toBe(2)
  })
})
