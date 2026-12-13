---
category: Changed
---

- Require DeepSeek Harness `0.3.0-rc.1` (`engines.dsh`): the `@deepseek-ai/dsh-*` peers move to `^0.3.0-rc.1`, `@deepseek-ai/cordis` to `^4.2.0`, `@deepseek-ai/schemastery` to `^3.20.0` and React to 19, matching the host's own dependency set.
- Migrate to the 0.3.0-rc.1 seams: the role projection registers through `SessionProjectionRegistry.register()` (awaited, returns a handle), the role persona registers a `SystemPrompt` section that now stacks over a persisted descriptor section instead of being refused as a duplicate, the model-switch notice listener takes the host's per-step `modelSelection`, and the subagent policy reads the settings route list (`allowedRoutes()`).
