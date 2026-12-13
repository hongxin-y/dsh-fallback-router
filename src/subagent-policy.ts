/** Live subagent policy, independent of the session's historical events. */
import type {} from '@deepseek-ai/dsh-tool-subagent/model-selection-settings'

export type PolicyRoute = { readonly provider: string; readonly model: string }

export type EffectivePolicy =
  | { readonly state: 'disabled' }
  | { readonly state: 'enabled'; readonly allowedModels: readonly PolicyRoute[] }
  | { readonly state: 'unprovable' }

/** The host validates and detaches the routes; undefined means the setting is off. */
export function effectivePolicy(routes: readonly PolicyRoute[] | undefined): EffectivePolicy {
  if (routes === undefined) return { state: 'disabled' }
  if (routes.length === 0) return { state: 'unprovable' }
  return { state: 'enabled', allowedModels: routes }
}
