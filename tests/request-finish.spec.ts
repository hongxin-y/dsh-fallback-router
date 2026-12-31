/**
 * DSH 0.4 request-recovery contract.
 *
 * The host replaced the failure-only `agent/request-error` waterfall with
 * `agent/request-finish`, which runs for EVERY finished model-request attempt.
 * Failure facts live on `reason.failure` only for `error` and `aborted`
 * finishes. These cases pin both sides of that contract: non-failure finishes
 * pass through untouched, while a failed finish is routed from the failure
 * carried by the finish reason.
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { apply, stateStore } from '../src/index.ts'
import { MemorySettings } from './support/memory-settings.ts'
import { installLlmRetryStub } from './support/llm-retry-stub.ts'
import {
  cfg,
  dispatchRequestFinish,
  llmRetryEvents,
  makeAgent,
  normalPolicy,
  switchEvents,
} from './support/harness.ts'

let ctx: Context

beforeEach(() => {
  ctx = new Context()
  ctx.plugin(MemorySettings)
})

afterEach(async () => {
  await ctx.fiber.dispose()
})

describe('DSH 0.4 agent/request-finish contract', () => {
  it.each([
    { kind: 'stop' } as const,
    { kind: 'tool-calls' } as const,
    { kind: 'max-tokens' } as const,
  ])('passes a successful $kind finish through without retrying or switching', async (reason) => {
    const { agent } = makeAgent('finish-success', { provider: 'mock', model: 'gpt-4o' })
    installLlmRetryStub(ctx)
    apply(ctx, cfg({ rootChain: ['mock/gpt-4o', 'other/gpt-4o'] }))

    const action = await dispatchRequestFinish(ctx, agent, {
      reason,
      retryPolicy: normalPolicy(),
    })

    expect(action).toBeUndefined()
    expect(llmRetryEvents(agent)).toHaveLength(0)
    expect(switchEvents(agent)).toHaveLength(0)
    expect(stateStore(ctx)?.peek(agent.id)).toBeUndefined()
  })

  it('routes an aborted finish from reason.failure when the turn signal is still live', async () => {
    const { agent } = makeAgent('finish-aborted', { provider: 'mock', model: 'gpt-4o' })
    installLlmRetryStub(ctx)
    apply(ctx, cfg({ rootChain: ['mock/gpt-4o', 'other/gpt-4o'] }))

    const action = await dispatchRequestFinish(ctx, agent, {
      reason: { kind: 'aborted', failure: { message: 'stream ended by provider', code: 'AUTH' } },
      retryPolicy: normalPolicy(),
    })

    expect(action).toEqual({ kind: 'retry' })
    expect(stateStore(ctx)?.peek(agent.id)?.stepFailures.switchCount).toBe(1)
    expect(switchEvents(agent)).toHaveLength(0)
  })

  it('does not act on an aborted finish once the turn signal is aborted', async () => {
    const { agent } = makeAgent('finish-cancelled', { provider: 'mock', model: 'gpt-4o' })
    apply(ctx, cfg({ rootChain: ['mock/gpt-4o', 'other/gpt-4o'] }))
    const controller = new AbortController()
    controller.abort()

    const action = await dispatchRequestFinish(ctx, agent, {
      reason: { kind: 'aborted', failure: { message: 'user cancelled', code: 'AUTH' } },
      signal: controller.signal,
    })

    expect(action).toBeUndefined()
    expect(stateStore(ctx)?.peek(agent.id)).toBeUndefined()
  })
})
