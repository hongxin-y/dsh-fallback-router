---
category: Changed
---

- Require DeepSeek Harness `0.4.0-rc.2`: move `engines.dsh` and the `@deepseek-ai/dsh-*` peers to `^0.4.0-rc.2`, `@deepseek-ai/cordis` to `^4.3.0`, and `@deepseek-ai/schemastery` to `^3.21.0`.
- Migrate request recovery from the removed `agent/request-error` waterfall to `agent/request-finish`: retry and fallback decisions read the serving config and the failure carried by `error`/`aborted` finish reasons, and pass non-failure finishes through untouched.
