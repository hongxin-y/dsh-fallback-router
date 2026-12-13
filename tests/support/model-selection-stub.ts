/**
 * In-test registration seam for the host's `installModelSelection`
 * (`@deepseek-ai/dsh-agent/model-selection`).
 *
 * **The real host implementation is registered here — nothing is mirrored.**
 * The repo's own policy is that the real `@deepseek-ai/dsh-agent` module is the
 * only truth (`tests/host-native.spec.ts`) and the function is a public root
 * export; a hand copy is exactly the failure mode this suite already paid for
 * once — Task 4 had to *add* the omitted `agent/pre-step` notice listener
 * because the copy mirrored only `agent/request`, which is why the suite stayed
 * green while production injected a durable `[model changed: …]` notice on
 * every admitted step (evidence E21). With the copy gone, any upstream change to
 * the listener, its comparison, or its guards reaches this suite automatically.
 *
 * DSH 0.3.0-rc.1 narrowed the function to that ONE responsibility: it no longer
 * re-applies a captured selection over the request (the old `(ctx, selection)`
 * shape, whose `agent/request` listener made the composition order decide the
 * served route). `installModelSelection(agentCtx)` now registers a
 * `prepend: true` `agent/pre-step` listener that appends the switch notice when
 * the step's frozen `modelSelection` differs from the persisted request header.
 * The step route itself is host-owned (`AgentModel.current()` over the
 * `modelSelection` projection), so there is no shared mutable selection to
 * drive any more: a test states the step's selection in the event payload.
 *
 * @module tests/support/model-selection-stub
 */

import type { Context } from '@deepseek-ai/cordis'
import { installModelSelection } from '@deepseek-ai/dsh-agent'
import type { ModelSelection } from '@deepseek-ai/dsh-agent'

export type { ModelSelection }

/**
 * Register the REAL host `installModelSelection` on `ctx`.
 *
 * @param ctx - the context to register on. Production installs it in the
 *   selected agent's unpublished setup scope; the listener reads only
 *   `agent.session` and the event's `modelSelection`, so the shared test
 *   context is an equivalent seam and keeps registration order explicit.
 * @returns the host disposer (the listener also dies with the context fiber).
 */
export function installModelSelectionStub(ctx: Context): () => void {
  return installModelSelection(ctx)
}
