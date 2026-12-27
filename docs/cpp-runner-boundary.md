# C and C++ execution boundary

## Current release

ATELIER is a browser-based Vite/React application with Supabase persistence. It does not ship an isolated native compiler or execution service. The C and C++ introductory tracks are **code-tracing/output prediction** exercises. Their deterministic checks compare an answer against curriculum data; they do not compile or execute submissions. Do not describe this as hidden-test code judging, secure native execution, or execution-backed proof. Frontend answers and client-side XP are inspectable; this is practice, not a trusted assessment. GitHub URL submissions and web validation profiles must not substitute for native execution.

## Future runner architecture (not implemented)

Browser calls an authenticated server-authoritative submission endpoint (not a public runner or shell). Resolve the authenticated account from the verified token, not request fields. Server checks the path, quest ID, prerequisite progress, attempt quota, language allowlist (C17 or C++17 as explicitly selected by the quest), challenge revision, and maximum UTF-8 submission size. Fetch immutable, versioned test data solely from private server storage. Never return hidden stdin/expected stdout or raw hidden-case logs to the browser.

A separate restricted worker accepts a signed, short-lived, single-use job. Only the server can enqueue jobs; browser cannot choose compiler flags, filesystem paths, limits or test vectors. The worker compiles and runs each submission in ephemeral isolated sandboxes with no host/share mounts, outbound network, cloud metadata, secrets, or privileged capabilities. Use a hardened VM/microVM or a security-reviewed sandbox with equivalent isolation; ordinary unrestricted containers and browser WASM are not enough for a production native judge. Use fixed compiler executable and argument arrays (no shell interpolation), non-root identity, read-only base filesystem, restricted syscalls, bounded scratch storage, and enforced isolation for compiler *and* learner executable. Destroy job state after work, including on timeout or cancellation. Queue admission limits and rate limits are needed to prevent abuse and protect cost.

Illustrative initial server-side ceilings (load-test and review before adoption, not current guarantees):

- UTF-8 source: 32 KiB; compilation wall time: 10 s; runtime per case: 2 s.
- Runtime memory: 128 MiB; compilation memory: 512 MiB; process limit 16.
- Scratch storage: 64 MiB; combined stdout/stderr: 64 KiB per case; terminate excess output.
- Bound total cases, total wall time and concurrent jobs per account; stop on first failure or return an aggregate result without disclosing hidden data.

Use a pinned compiler/toolchain, bounded result payloads, and controlled test fixtures for deterministic results. Explicitly define exact output comparison per challenge (e.g., normalize CRLF to LF and optionally remove one terminal newline; do not trim meaningful interior whitespace). Avoid undefined or implementation-dependent behavior in reference/test cases.

## API contract sketch (future only)

Request: `{ questId, challengeRevision, language: "c" | "cpp", source, idempotencyKey }`. Authenticate via session identity; validate request strictly. Idempotency keys are account-scoped and bound to the submission digest. A reused key with different content is a conflict.

Response: authenticated job ID and status; poll an account-scoped status endpoint or trusted realtime channel. Outcomes: `queued`, `running`, `accepted`, `wrong-answer`, `compile-error`, `runtime-error`, `time-limit`, `memory-limit`, `output-limit`, `cancelled`, `unavailable`, `internal-error`. Only `accepted` from a verified runner for the bound user, quest revision, source digest and attempt can authorize completion. Expose concise, sanitized feedback, public-case diagnostics where safe, and aggregate hidden-case counts; never trust client-supplied pass flags or XP.

Server persists immutable attempts and applies progression in a transaction with unique completion key `(user_id, quest_id)`. Validate prerequisite again, then record completion and award XP once (retries/concurrent requests are no-ops or return existing result). For unavailable, invalid, expired, incomplete or unknown responses, fail closed; no XP, unlock, or achievement. Do not persist source beyond agreed retention and exclude source code and tokens from routine logs.

## Release gate and acceptance tests

Before exposing code execution publicly, verify isolation against network access, host path access, inherited environment/credentials, process spawning, scratch/disk/output overflow, compiler resource exhaustion, infinite loops and runtime memory exhaustion. Review worker images and dependency patching; audit queue/runtime availability and cost controls. Run only controlled test fixtures in a properly provisioned isolation environment. This document does not assert those tests have been executed.

- Correct reference programs pass all public/private cases; wrong, empty, noncompiling and language-mismatched submissions cannot award XP.
- Wrong answers do not reveal private fixtures; compiler/run error output is sanitized and truncated.
- Timeout, crash, rejected queue, stale result, malformed or unknown status: no completion, no unlock.
- Replay, duplicate response, concurrent submit, or cross-account job ID cannot award XP twice or affect another user.
- Frontend traces: verify correct/incorrect/empty responses; labels never imply compilation; existing frontend progress remains intact.

Do not configure any third-party execution provider, secret, or hosted service implicitly. Provisioning, security review and server-side authority are separate deployment work.
