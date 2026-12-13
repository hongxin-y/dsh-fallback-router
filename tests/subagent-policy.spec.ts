/**
 * Subagent policy resolution tests (plan dsh-012-subagent-routing T1; spec D1).
 *
 * DSH 0.3.0-rc.1 made the policy a live settings read
 * (`subagentModelSelection.allowedRoutes()`): session policy events are ignored
 * and the host validates/detaches the routes itself. The pure module therefore
 * only classifies the live answer — absent means disabled, an empty list means
 * the host enabled the setting but proved no route (unprovable), otherwise the
 * list is the allowlist.
 */

import { describe, expect, it } from 'vitest'
import { effectivePolicy } from '../src/subagent-policy.ts'

const routeA = { provider: 'deepseek', model: 'deepseek-chat' }
const routeB = { provider: 'openai', model: 'gpt-5.2' }

describe('effectivePolicy', () => {
  it('undefined (settings service absent or setting off) → disabled', () => {
    expect(effectivePolicy(undefined)).toEqual({ state: 'disabled' })
  })

  it('a host-validated route list → enabled with exactly that list', () => {
    const policy = effectivePolicy([routeA, routeB])
    expect(policy).toEqual({ state: 'enabled', allowedModels: [routeA, routeB] })
    // Plain data in, plain data out: the result is a fresh object shape the
    // plugin can carry across the dispatch boundary.
    if (policy.state === 'enabled') expect(typeof policy.allowedModels[0]?.provider).toBe('string')
  })

  it('an empty list (setting on, nothing proven) → unprovable, fail-closed', () => {
    expect(effectivePolicy([])).toEqual({ state: 'unprovable' })
  })

  it('never throws for the host-provided shapes', () => {
    const inputs: Array<readonly { provider: string; model: string }[] | undefined> = [
      undefined,
      [],
      [routeA],
      [routeA, routeA],
    ]
    for (const input of inputs) {
      expect(() => effectivePolicy(input)).not.toThrow()
    }
  })
})
