# Production readiness

Chartrove's production acceptance is outstanding. This page indexes acceptance evidence and the
November 2026 ownership and consolidation history. The canonical architecture, bounded first
milestone and restart authorization are in [#510](https://github.com/chartrove/chartrove/issues/510).

## Current maintenance boundary (2026-12-12)

One Chartrove maintainer retains responsibility for documentation reconciliation and bounded
security maintenance. General implementation and the earlier Go projection and host experiments
remain suspended under [#510](https://github.com/chartrove/chartrove/issues/510).

[HTML sanitization PR #512](https://github.com/chartrove/chartrove/pull/512) merged into `main` on
December 11, 2026 at `85cbdc7711751cc62da42502e2efce66d3fa2b29`. The [hosted macOS ARM64 Desktop retry](https://github.com/chartrove/chartrove/actions/runs/47417134075/job/150090572579)
passed at reviewed head `7d812926726d02049afeae6806a8ac7b202094f5`. Backend, Frontend and four
CodeQL checks retained their original passing results.

The [initial Desktop attempt](https://github.com/chartrove/chartrove/actions/runs/47417134075/job/145335724361)
was cancelled before runner assignment. Production acceptance, native GUI adoption, independent
recovery and live operational validation remain outstanding under the gates below.

## User-directed repository consolidation (2026-11-10)

Feature work is paused at the user's explicit request: publish existing changes, merge the three
open PRs (#431, #488, #509), and delete branches only after proving their changes are integrated.
The sole checkout remains in place; ignored artifacts, private evidence and reclamation refs stay intact.
The existing #509 branch carries the original three PR heads through normal merge ancestry for one
protected consolidation review/check run. This is integration, not a release or production certificate.

- #431 remains a documentation-only proposal; no MCP service, provider registration, catalog adoption
  or external disclosure is implemented or authorized by merging it.
- #488's historical native timeouts, signup failures and uncalibrated rejection control remain
  unresolved. Its receiving-profile and native multipart changes do not acquire runtime acceptance
  merely by entering `main`; #487 stays open.
- The previously storage-blocked exact #509 head `e9eb06d2c8d609def5ecb3f77a574aa29ba55184`
  now passes canonical Node/browser/production/Storybook validation: 865 browser successes and one
  skip, all four step exits zero, normal scratch/lock cleanup and unchanged tracked source. The
  earlier preflight failure is retained. The combined source still needs its own validation and
  protected matching-head checks; no storage guard was lowered or bypassed.
- #474, #479/#504, #487, #507, normal native GUI, independent recovery and live operational gates
  are not closed by consolidation. No stopped clinical/host experiment series is restarted.
- Five historical `migration/upstream-pr-*` heads contain unmerged changes. Their deletion needs
  an explicit disposition; do not silently activate old chat/OCR features to make branches disappear.

## November 2026 ownership and execution record

- Exclusive writer at that checkpoint was the Pi session. Current ownership follows the maintenance boundary above.
- Canonical repository: `chartrove/chartrove`; default branch: `main`.
- Canonical checkout after reclamation: `/Users/osama/Code/chartrove/chartrove`.
- Use only the primary checkout, switching task branches there. Do not create linked worktrees.
- Deliver small tested PRs and verify exact merged source. Preserve source, failures and private evidence.
- No live deployment, real medical records, clinical authorization, production identity changes or sensitive
  credentials are authorized. Synthetic isolated acceptance is distinct from live operation.

## November 2026 implementation sequence

1. Reclaim the repository: inspect all worktrees, branches, stashes and prior closeout; establish no competing
   writer; preserve ignored files and unique history; remove obsolete worktrees normally; relocate the primary
   checkout, fix remotes and active references, and verify CLI and terminal identity.
2. Reassess current source, CI, ADRs and open issues/PRs. Recover draft #466 without assuming its tests or
   review are complete. Review #431 as a proposal, preserving original Fasten provenance and reuse direction.
3. Establish a synthetic baseline across backend, frontend and desktop; inspect trust boundaries, storage,
   family authorization, Authentik, ingestion, export, consent, audit and recovery. Prioritize reproduced
   production blockers, not issue count.
4. Implement and validate bounded corrections, including full import/update integrity and direct SMART/PKCE
   where supported. Chartrove remains authoritative; Medplum and external agents stay optional and isolated.
5. Qualify reproducible immutable release artifacts, supported deployment configuration, monitoring,
   rollback and independently restored synthetic backups. Run end-to-end synthetic household acceptance.
6. Report an exact release candidate only when every acceptance gate below has current evidence; otherwise
   continue safe independent work and identify genuinely external authorization blockers precisely.

## Production acceptance gates

| Gate | Evidence required | State |
| --- | --- | --- |
| Repository custody | [Reclamation receipt](repository-reclamation-2026-11-09.md), one checkout, canonical remote | Verified; Pi launch-path anchor pending session restart |
| Clinical integrity | Lossless import/export, idempotence, updates, attachments and provenance | Reader, [atomic store](clinical-snapshot-persistence.md), owner API and [clinical UI](clinical-import-ui.md) integrated; scoped synthetic fidelity/update/recovery evidence exists; broader ingestion/GUI remain |
| Identity and access | Native recovery; synthetic Authentik; distinct family identities; negative/revocation tests | Native bridge UUID/session binding integrated; bounded stable-context repairs accepted; remaining #474 callers and full household/recovery/Authentik remain |
| Confidentiality | Encryption/key handling, secure defaults, bounded logs and network behavior | [Source request](provider-log-privacy.md) and [dynamic response](provider-response-privacy.md) corrections integrated; broader gates remain |
| Consent and audit | Scoped consent, attribution, transactional audit and live authorization | Owner-confirmed API/UI, active JWT receiver checks and bounded post-commit refresh integrated; household/provider consent still open |
| Recovery | Independently restored encrypted synthetic data, wrong-key failure, restart and rollback | SQL/HTTP snapshot-copy restore tested; independent operator/key-loss and whole-household gates remain |
| Application acceptance | Browser, embedded backend and native desktop synthetic workflows | Pending #487: 788 browser passes/one skip and exact-c9 twelve-check hidden native success; later native races/signup and exact-eed runtime fail; visual GUI still permission-gated |
| Supply chain and release | Dependency findings triaged; immutable source-bound artifacts and reproducible build evidence | Source-bound ad-hoc packages/restores retained; latest exact-7f candidate is unaccepted, not current-main/published/notarized |
| Operations | Documented deployment, health, monitoring, retention, recovery objectives and rollback rehearsal | Not reassessed |

## Accepted source and current work

- Clinical UI #477 qualified corrected head `6d161d4c42c5b6aeec8c6d68e33b4f53bbca5f54`
  (42588079214), then merged at `8629b689e41915b09e95cfba6d9cedc24976bd50`.
  Exact-main validation 42590642336 passed. The coupled stale-identity/cleanup-error regressions,
  exact source-specific display and composed encrypted flow are documented in the UI receipt.
- Stable legacy context repairs #476 and #478 are accepted. The follow-up qualified exact head
  `f094d12f3fbe230f320306191a5131c710682a84` (42592715042), merged with no unresolved threads
  at `dc48128ad8691513ae9c2e8607567482849f6c8f`; exact-main 42594974931 passed.
  [#474 remains open](request-context-isolation.md) for actual remaining callers, not hidden by CI.
- PostgreSQL #480 qualified exact head `e0c02909e447882f1deea92f200ab3eefbd3ec7b`
  (42601840418), merged at `3c1acc588600fe4d5ef8b072696cc6302c2a2da3`; exact-main
  42605419029 passed. Actual pinned disposable PostgreSQL runtime exposed and corrected an
  identical-Patient update misclassification. Exact originals, precision/scale, ownership,
  rollback/reopen and concurrent deletion have real runtime controls. The
  [PostgreSQL receipt](clinical-snapshot-postgres.md) retains #479's instrumented maximum-load
  limit; this is not production PostgreSQL security/operations or independent recovery acceptance.
- Clinical/remaining request-bound #481 qualified exact head
  `a594cd5e8ab32b126a7e707727efc3672e69c476` (42608933755), then protected matching-head
  merged at `1e8dbc74c72fdac7e51b3a5c68c7b288b0da95b5`. Exact-main 42611382211 attempt 1
  failed hosted macOS runner acquisition before any CodeQL Go step (runner ID 0); application jobs
  passed. Failed-job-only attempt 2 subsequently passed at the same exact merged SHA; the initial
  infrastructure failure remains recorded.
- Diagnostic #482 qualified exact head `ca1672ac68aebb4c1f81748b4db0bffbb1438eab`
  (42618587011), then protected matching-head merged at
  `92c31890c5ef34f462241d2961186d3b09a45730`; exact-main 42622419523 passed. The
  explicitly opt-in, unauthenticated query scope pins the selected owner's UUID without Gin/JWT
  authentication claims. Actual encrypted graph/boundary and complete race controls pass.
  Unsafe mode remains default-off/not production-approved; #474 inventory/review remains open.
- Native #483/#484 adds a private create-once bounded smoke receipt and separately gated hidden
  native test windows, corrects the stale SMART smoke argument/identity false-positive control,
  and refuses nonfresh synthetic directories before storage. Clean exact-68e checkpoint
  `68e3c9732e6438c8dbf8ba4dbeda276c3207144a` includes accepted #482: full packaging,
  strict extracted ad-hoc signature, actual packaged encrypted WAL restore (3.82s / 4.19s),
  pre-GUI invalid-flag refusal and all ten actual hidden native WebView/service checks pass.
  A separate private invalid-token overlay at the earlier unchanged smoke-page checkpoint correctly
  fails that control instead of counting any exception as success. See the
  [native runtime receipt](native-smoke-runtime.md). Exact head
  `2a03fea8a4932f5d57ac42e06a5a8c6246eea732` passed seven checks (42624220876), protected
  matching-head merged at `0252c677ffd3c56900eacf60d7c214401a7effe3`; exact-main
  42627751541 passed. This is hidden native runtime, not interactive visual acceptance.
- Accepted #485/#486 confines automatic application JWT insertion/local auth-error handling to the
  configured API's scheme/host/path namespace, not external Lighthouse or prefix siblings. Synthetic
  opaque-native URL and registered-provider controls correct invalid null-origin bases without
  trusting equal null origins. Genuine five accepted-classifier/four native-base reds and a newly
  introduced DI-seam wiring omission are separately recorded. All 41 coupled controls, full frontend
  (772 passes/one skip, Node/production/Storybook), full native race, clean exact-b916 package,
  strict signature, actual packaged encrypted restore and ten hidden native checks pass. The custom
  smoke page does not exercise the normal Angular interceptor. See the
  [application token receipt](application-token-boundary.md). Exact head
  `323aaf278892b740263628735658eaf8c18311eb` passed seven checks42630052659 attempt2
  after a Desktop runner-acquisition failure before steps; failed-job-only rerun is distinct from
  rerunning all jobs. Protected #486 merged `1b7a2b243fa78734638cc79d80089255cbb7d9cd`;
  separate exact-main42638457680 attempt1 passed.
- OIDC account-actor #489 repairs four remaining aliased Gin lookups across five secure routes.
  Focused lifetime races and ordinary owned-TLS recovery pass; the bcrypt instrumented timeout
  remains incomplete. Exact head `0f54002f7408f0d7eac7fd6ebaa33daf6e8cca67` qualified seven
  checks42663352354, protected merged `6054e7bb50cf7b972bf21d8440410190378c4bea`;
  separate exact-main42668872750 passed. #474 inventory remains open.
- [Access-token issuance #490](access-token-persistence.md) now refuses credential delivery after
  reported persistence failure, with fixed handler error/log and issuance no-store. Genuine red,
  focused race, real SQLCipher/JWT stored/absent-row/foreign-denial/revocation controls and complete
  ordinary handler/middleware compatibility pass. It is not an authentication-bypass finding or
  universal rollback guarantee. Exact head `8c098702c1d16e09854e831d04c159d871932c29`
  qualified seven checks42676427229, protected #491 merged
  `8eebe540e72e846b345f3a3d427139ed2ad7cc99`; separate exact-main42689213196 passed.
- [Companion credential consumer #492](companion-token-privacy.md) removes whole-response JWT
  logging and stale QR/modal/profile state. Eight genuine initial reds then twenty actual component/
  template/registered-HTTP boundary controls pass. Fresh complete source validation on normally
  integrated `2e414141ffb014f1fb54d868865fe031854696f4` records Node/browser/production/Storybook
  exit0, 792 browser successes/one skip and normal scratch cleanup. The earlier interrupted parent/
  naturally completed orphan/uncaptured final exit stays separate. Explicit sharing remains; client
  cancellation/clearing does not imply server rollback, revocation or undo of copied credentials.
  Exact `5391dca276443d1384278d72c667f7cc83ba4eea` passed seven42693108010; protected
  #493 merged `921f42adc2cba7d80e016cd0ecb901dd26c0f014`; separate exact-main42698388769
  passed and #492 closed boundedly. Normal native/mobile GUI acceptance remains pending.
- [Standalone loopback #494](standalone-loopback.md) aligns factory/sample/default address
  construction and both Compose host-publication defaults without an image ENV overriding
  operator configuration. A guarded producer derives the deliberate container-side wildcard
  sample; existing private configs, key/registration/TLS/native no-TCP policies stay unchanged.
  Two genuine default/sample reds plus five address reds, a Compose source-contract red,
  focused races, complete ordinary config/web0.619/329.951s, full config race1.721s, vet,
  six daemon-free Compose parses and original/current synthetic Docker context controls pass.
  Integrated `7a57a5ac0b849fc77a73405c81170f26dddf4c00` preserves all ten source hashes;
  focused integrated races2.760/3.326s. Exact `2c0ae15ae67c16580119daa3a6c6b44839b917e4`
  passed seven42701210530 PLUS actual native amd64/arm64 image builds42701211447;
  protected #495 merged `5bf2ca0ff56806f26e28f8429b688bdc18ed12a6`. Separate exact-main
  42703989021 and both container42703989082 jobs passed; #494 closed boundedly. No
  registry/release publication, bitwise reproducibility, container-network or deployment certificate.
  Additional exact-dc7454 clean CLI runtime shows actual omitted/blank/explicitIPv6 loopback
  listeners with empty STANDBY profiles/health200/no database. Owned SIGTERM/wait observed,
  not graceful shutdown, ordinary encrypted records, TLS or enforced whole-binary egress.
- [Legacy provider rejection bodies #496](legacy-provider-response-privacy.md), product
  checkpoint `65d7b54fa2e60c549d3db9d344c14756faebd684` from accepted5bf2ca0f.
  Three actual-SDK OAuth description canary reds
  0.586s precede a last client-option boundary: failed-body own reads bounded4096+1/close,
  exact safe JSON/form OAuth classifications, canonical status reason, success bytes untouched.
  Six factory sites adopt it. Full models race79.803s, handler logging race7.480s, compile/vet
  pass; complete ordinary models/handler/web4.630/226.193/103.613s/captured Go-test0,
  eight source hashes unchanged. Native cmd/host/shell/SMART/smoke compile explicitly
  ran no tests. Exact `dc74540f80dd597d12867c7f068abed313794cde` passed seven42711274175,
  protected #497 merged `5128397733d2a693f916e6ae59b1678ffa3a4a28`; separate exact-main
  42713900458 passed and #496 closed boundedly. Headers/URLs/2xx OAuth errors/SDK
  request cancellation/global privacy are not certified.
- [Optional platform startup #498](optional-platform-startup.md) has validated local product
  `7ebfac7493121cd362f5c53713b3557abf514527`. Actual synthetic
  encrypted engine startup503/panic baseline and real settings nil-error/mixed-pair reds
  precede typed remote-outage-only continuation, bounded registration and atomic ID/secret
  storage. Actual owned non-STANDBY startup, SQLite/PG fault controls, focused races/vet,
  full ordinary database/web161.040/63.327s/captured Go-test0 and full native core races pass.
  Existing automatic healthy registration policy remains, not a telemetry/egress opt-out.
  No live registration, deployment, graceful shutdown or global offline/recovery certificate.
  Exact `42219322fb5f756eb28dbfae4e528f024e42d923` passed seven42720034229; protected
  #499 merged `390005131e536a32d07d15453a6e7317b43cdb5f`; separate exact-main42722429637
  passed and #498 closed boundedly.
- [SDK request lifetime #500](provider-request-lifetime.md), validated local product
  `add8c7bb92821b54b514519d1f94e42189188942` on accepted39000513, is accepted boundedly. Actual SDK pre-cancel/deadline/body-cancel
  reds1.346s precede a copied-client constructor/request lifetime link through EOF/Close.
  Six current factory sites adopt it; deliberate detached jobs remain detached, no new
  default budget/Gin/JWT copy. Models race24.856s, handler context/log regression8.843s,
  paired actual SDK privacy/OAuth compatibility and lifecycle/vet controls pass. Complete
  ordinary models/handler/web2.099/87.027/64.876s/captured Go-test0/nine source hashes and
  full native core races pass. No full handler/web race, new native package/runtime/GUI,
  global SDK/privacy/lifetime or provider/recovery certificate. Exact1ebbf0b4 passed
  seven42725999870; protected #501 merged a7432c368d9e3dd55488c9d43f86bd3b4f007f7c;
  separate exact-main42728469591 passed and #500 closed. #474 remains open.
- [SDK diagnostics #502](provider-sdk-diagnostics.md), product
  `4cbb7af0a513c2580b46ebd939898e06803581a8` on accepted a7432c36: exact988487fc passed
  seven42733463248; protected #503 merged b33a994571f45897867d7c920029d1f50503b265;
  separate exact-main42735717066 passed/#502 closed. Actual SDK error/debug
  request-location reds0.594s and a separate
  draft unexported panic-field gap0.335s preceded isolated instance logging/typed error
  forwarding. Six callers use an owned factory, original successful/partial data and
  typed cancellation/OAuth inspection retained; no global stdout/stderr/parent-field
  privacy claim. Complete models race23.512s, handler regression8.995s, actual warning/
  Binary/manual-factory/all-severity/owned Fatal-Panic/forwarding/vet pass. Full ordinary
  models/handler/web2.652/97.691/66.268s/captured0/eight hashes pass. Native invocation
  retained host signup500/expected200 at18.20s; other components pass. Accepted-source
  host control25.501s then one unchanged candidate host23.504s pass separately, no
  established cause/budget relaxation/host experiments or erased failure. No new native
  package/runtime/GUI, global SDK/recovery certificate; hosted success does not erase
  that local invocation or classify its cause.
- [Clinical projection #504](clinical-projection-qualification.md) did not repair
  #479's maximum race. Accepted-b33 baseline176.171s, finite two-worker trial135.921s
  and private absence-overlay308.562s all failed `context deadline exceeded` before
  writer reservation (0), unchanged2m/5001resources/1204010bytes/16MiB/15m package.
  Bounded unit/semantic/microprofile controls are not actual maximum acceptance.
  All three Go trial files/patch/hashes were privately preserved then only task changes
  restored; JS prototypes never entered source. No optimization, catalog/pool/dependency,
  host/scheduler/priority/capture or budget change adopted. Local trial series stopped;
  #479/#504 remain open, no new production-readiness or recovery certificate. Docs-only
  exactcd9c59ea passed seven42745242928/protected #505 e0e6bbb2/separate main42747314980.
- [Encryption response cache #506](encryption-response-cache.md), two-file product
  `6f89d613232cf2121d20930a2a32e1bf42816b31` on accepted e0e: exacthead15de2134 passed
  seven42756596719; protected #508 merge55e5383d/separate exact-main42758364242 passed
  and #506 closed boundedly. Actual registered STANDBY GET200/no-storefalse plus
  ten tracked header failures2.184s precede three local response directives. No key body
  printed/exported; isolated actual-route/real SQLCipher no-account lifecycle race54.992s
  passes. Legacy unlock race still fails bootstrap500 with current530.567s AND accepted
  pre-header overlay600.215s; no header/host cause or fulllegacyrace acceptance. Initial
  ordinary60.859s failure retained; accepted35.393s then one unchanged current27.360s
  selected encryption/unlock ordinary pass. Full ordinary handler566.432/web280.445s,
  actual Go-test0/two frozen hashes0/ownedwrapper absent; vet/diff pass. Six native race
  builds are compile-only/no tests, actual cmd2.198/smoke1.313s races pass; not full local
  nativecore/newpackage-GUI/olderOS or browsercache/zeroization/key-custody/recovery
  certificate. The original legacy race/ordinary failures remain counterevidence.
- [Encryption consumer #507](encryption-setup-consumer.md), draft product8ec14fd0e2
  from55e: actual registered HTTP25/20FAIL and actual component/template8/7FAIL precede
  literal-success/private-error/empty-completion boundaries, bounded unlocked-state
  observation and owned private lifecycle.400/500 baseline failures were raw-error
  privacy contracts, not false-ACK behavior; correction retained. Current73 selected
  browser controls pass; Node27pass/two filesystem skips. Ten frozen hashes match.
  Complete canonical frontend preflight exited1 before steps:42GiB available versus
  unchanged50GiB guard; ownedwrapper absent/no lock. Do not bypass storage guard or
  discard evidence. Full Angular/production/Storybook receipt, protected matching-head
  and separate exact-main acceptance remain pending; existing hosted Frontend does
  not run Storybook. No native GUI/crypto/key-custody/recovery/readiness acceptance.
- The historical exact-b916 package and newer #487 inspection candidates are not a published,
  notarized/current-main release, older-macOS or independent key-custody qualification.
  [#487](https://github.com/chartrove/chartrove/issues/487) remains draft despite source checks:
  exact-c9 hidden twelve-check success is distinct from subsequent eed/7f runtime timeouts and an
  uncalibrated guard-bypass negative. A private finite activity-hint experiment also failed and was
  not adopted. The latest retained ZIP is exact-7f, not this source head or accepted runtime.
  Prior archives remain private and byte/hash verified; overlay packages remain separately labeled,
  and the exact-source ZIP is restored/compared after overlay packaging.
- Earlier, the normal Cua route launched the exact-a594 clinical inspection app with a fresh synthetic,
  explicitly **unencrypted** SMART-UI-test directory; no record/profile/consent input occurred.
  Exact-window capture instead refuses `direct_capture_consent_required`; TCC booleans do not
  prove direct-capture consent. Two bounded AX reads showed only window/menu chrome. No screenshot,
  blind/foreground input, permission bypass or update occurred. The named lifecycle ended; the
  task-owned synthetic app remains running. Legitimate owner approval via
  `cua-driver permissions grant` is needed for visual QA, not an inferred grant or overall blocker
  while safe independent work remains.

The following slice plans are historical implementation intent. Current acceptance is above and in
exact-source receipts, not the earlier future-tense wording.

## Initial observations (historical)


- Initial primary `main` was clean at `91509eb7e3a23f5683f562d58b5dad1879cd1dbb`, five commits behind
  `origin/main` (`b3144a99a84e7e876bd4e964fc8201d11d5dfa4d`). No stash was listed.
- Three linked worktrees exist: Atlantic blue branding, theme and a detached exact-main build. Their heads
  are ancestors of remote main, and each has no tracked modifications or nonignored untracked files.
  Ignored build products and dependency directories must be preserved before removal.
- No repository `AGENTS.md` exists in the tracked primary tree. Shared owner instructions apply.
- Draft #466 preserves `f5cb683a1315fe932045812aff0e5f9596bf0d7f`. Its closeout explicitly leaves clinical
  persistence and repeat updates unfinished. The original local branch had been removed; a branch at that
  exact object has now been restored. GitHub reports all seven checks successful for that head, but this
  does not supply independent review, current-main compatibility or clinical end-to-end acceptance.
- Draft #431 remains unmerged at `e106e80f199c524c1d6a2461863a3971736051ef`.
- Repository visibility is public. Ignored preservation material must never be staged or uploaded.
- The legacy branch-protection endpoint returned 404, but active ruleset 26337029 enforces PRs, resolved
  threads, strict up-to-date seven-check validation, no deletion and no non-fast-forward. No bypass is needed.
- Reclamation and relocation are complete; see the [source/file preservation receipt](repository-reclamation-2026-11-09.md).
  The only checkout is canonical. Rex reports the new path. Pi's captured launch-path limitation is explicitly
  documented there, with a labelled nonrepository anchor rather than a duplicate clone or symlink.

## Historical plan: atomic clinical persistence

Exclusive Pi ownership continues in the primary checkout, task branch `task/clinical-snapshot-persistence`,
initially stacked on the qualified #466 reader and accepted #470 source-log correction. This is synthetic,
internal-only development; host/API/UI exposure comes after repository acceptance.

1. Revalidate the bounded raw collection at the database boundary, derive source identity from the exact
   FHIR base and Patient ID, and require the authenticated local owner. Never promote imported records to
   editable local provenance or infer grants/native authorization from origin metadata.
2. Commit source creation/reuse, all Patient/Observation upserts, ownership checks, associations, immutable
   original snapshot and payload-free audit together. Retain raw lexical values and unknown extensions;
   indexed projections are not a substitute for originals. No pre-commit success events.
3. Exact historical replay is a no-new-clinical-write acknowledgement, not permission to roll newer records back.
   Changed snapshots update current records while preserving originals and avoiding deletion of absent
   Observations (a bounded snapshot is not evidence of provider-side deletion).
4. Exercise encrypted reopen, distinct owners/endpoints/Patients, raw fidelity, repeated/changed import,
   injected final-write failure and rollback, concurrent import, cancellation, source/account deletion and
   backup/restore. Existing Fasten/manual import and grants must remain unchanged.
5. Require accepted migrations, source review and protected validation before integration. Then add the
   explicit owner-confirmed native bridge/API/UI action and synthetic end-to-end flow as its own slice.

## Historical plan: explicit owner-confirmed import API

Pi owns `task/clinical-snapshot-api`, stacked on the atomic store in #472. Add only authenticated owner
routes: explicit confirmation plus the expected receiving UUID, a bounded raw **string** collection that
never round-trips numeric values through JavaScript numbers, payload-free errors, owner-only metadata
and an attachment-only exact-original download. Publish refresh events only after a successful new commit.
Exercise real encrypted HTTP persistence/restore boundaries and negative/stale-recipient/parser cases.

Native/UI exposure follows separately. In particular, review the current main-window SMART bridge's
local-identity binding before adding clinical retrieval; main-window authorization alone is not evidence
of which local identity owns a provider connection. The UI must confirm the receiving local identity,
clear stale previews on identity change and never label owner-declared origins as provider attestation.
Legacy account/import writer coordination, numeric display precision and narrative/network egress also
remain application-wide acceptance items, not claims supplied by the internal store.

## Historical plan: scope the native SMART bridge

Pi owns `task/scoped-smart-bridge`, initially stacked on the locally tested API. Before exposing clinical
retrieval, bind each new native provider connection to a real authenticated local UUID resolved through
the embedded backend, not browser-decoded claims or a caller-supplied identity. Recheck active identity
before and after Patient/clinical reads and connection completion. Keep the existing main-window boundary,
provider credentials in Go and constant errors; do not add arbitrary URL fetching or an external auth service.
Cleanup must still release in-memory provider credentials after local logout/expiry. Match native/asset
signatures and preserve Patient-only operation, with cross-identity/window/session-change negative tests.
The clinical import UI and its explicit receiving-profile confirmation remain a subsequent slice.

## Historical plan: explicit clinical import in the Sources UI

Pi owns `task/clinical-import-ui`, stacked on the scoped native bridge. Preserve raw Patient text and
collection text rather than reserializing parsed numeric FHIR. Keep Patient-only import usable, add an
explicit bounded Patient/Observation retrieval/preview, name the receiving backend-verified local profile
and require authority confirmation before the owner-bound API write. Guard read/import/disconnect work,
discard stale identity results, keep transport-uncertain outcomes honest and do not infer provider-side
deletions or newer data from a previously seen digest. Exercise real handlers in controlled asynchronous
browser tests, plus synthetic native end-to-end repeated/changed import and encrypted restart/restore.
This plan does not authorize real providers, production identities, deployment or external record uploads.

## Implementation receipt chronology

- Reclamation PR [#469](https://github.com/chartrove/chartrove/pull/469) merged at
  `add1a4ad2cc6c95545c2fb7ead4eff50095df7c4`, after all seven required checks succeeded on
  `5ef82eb0c9f17e0daecb81d5eb358ef862a7524f` (Validation run 42547082306). Exact-main validation is
  separate and must be checked; this is not a product release.
- Resumed #466 merged at `dea9101b4b8959ba5f359fc9ce5d5bb57bdd71ca` after all seven checks passed
  exact head `469f06c16febdc50c501862f21d07a1f518ab9b0` (run 42556131799). Its implementation remains
  an unexposed in-memory reader, not a clinical-import action or end-to-end persistence acceptance.
- The [atomic persistence slice](clinical-snapshot-persistence.md), source checkpoint `626c6db23c`, is
  locally qualified and merged with accepted parent/main history without rewriting it. Exact originals,
  5,000-Observation acceptance, distinct scopes, replay/updates, encrypted restore, rollback/cancellation
  and deletion races have concrete synthetic evidence. The final-metadata focused race suite passed
  (25.102s) and maximum collection passed (32.018s). #472's initial seven green checks were insufficient:
  source review reproduced an entry-URL-only stale provenance defect; tests failed before correction,
  then both resource types and the full focused store suite passed under race (15.861s). The review thread
  was resolved with that evidence. All seven checks then qualified `b5a097f37d` (run 42560019280);
  #472 merged at `af644a006a8b5bc1bc857be0b8aad743b30f7b15`. Exact-main run 42561759380 passed.
- The [explicit owner-confirmed API](clinical-snapshot-api.md) is locally implemented on its own task
  branch. Real JWT middleware, encrypted HTTP originals/history, stale-recipient refusal, rollback/event
  ordering, strict/bounded intake and immutable backup-copy restore passed focused race tests (11.707s).
  Complete web/handler suites passed (63.519s / 51.416s). Native local-identity binding and the clinical UI
  are not implemented by this API slice.
- The [scoped native bridge](scoped-smart-bridge.md) now resolves local identity via the actual embedded
  JWT/account stack and guards connection/Patient/clinical reads before and after I/O. Real encrypted
  signup/delete/username-recreation tests and all native internal race suites passed. A separate
  soft-deleted-account middleware regression failed before correction (204 vs expected 401); the unchanged
  active-account positive control and complete middleware race suite passed afterward. Full Angular
  acceptance passed 724 tests with one skip and retained existing test-template console diagnostics.
  Native package vet/build and frontend structural/compiler validation passed; matching packaged GUI
  and clinical import/receiving-profile confirmation are not yet qualified. The bounded bridge merged
  via #475 after all seven checks qualified `6f6443607002d49ddb83dade6f5beb03c84e34bd` (42575202030),
  with no unresolved review threads. Protected matching-head merge is `5e44373a8496f475edc364552d2070a840d4a3fe`;
  exact-main validation 42578148508 passed. This is not independent security or GUI acceptance.
- #473 source review found synchronous refresh delivery could hold the sole import slot indefinitely.
  A real-bus, unconsumed-client HTTP regression reproduced the committed-response stall. The bus now offers
  optional nonblocking best-effort publication; the API never falls back to blocking delivery or creates
  per-import sender goroutines. The unchanged stalled-client test and a second changed import pass with
  both exact originals retained, while legacy-only notification is skipped with a fixed warning. Fresh
  focused HTTP race (12.949s), event-bus race (1.195s), full web/handler (62.819s / 52.351s), desktop graph
  controls (1.386s) and changed-package vet passed. All seven checks qualified `1b633bd28f` (42565808793),
  but protected merging was refused by a second unresolved source-review thread, not bypassed.
- #473's second review found both original-download slots could be retained by connected non-reading TCP
  clients. A real-socket test with two stalled 8 MiB originals reproduced failure to recover admission
  within 35 seconds. A separate 30-second response write deadline fixes it without altering global server
  timeouts; a subsequent caller retrieves exact original bytes while the first clients stay connected.
  Focused HTTP race passed (47.132s), full web/handler passed (62.264s / 82.430s), and the same real-socket
  test under the desktop graph passed (32.028s). All seven corrected-head checks passed on
  `14eded02f5ebc5518cccbb0963a6c5a37f9926aa` (42568249499), with both review threads resolved.
  Matching-head protected merge succeeded at `3fa5d8e993d1f4bb0d8d2b212eae4690a78a2e8d`; exact-main
  validation 42570752698 passed. This qualifies the scoped API slice, not overall production readiness.
- Initial whole-backend local execution exceeded a 240-second tool timeout during the database package.
  A diagnostic database run with an overly short 120-second test timeout ended during bcrypt cost-14
  fixture creation. No earlier semantic assertion failure was reported. These are incomplete baselines,
  not passing runs or proof of a product deadlock. The full local backend suite subsequently passed on
  `f329ceba66` with a 15-minute per-package budget; database 258.521s, web 101.154s, handler 65.263s.
  This completes the incomplete local baseline; it is not a substitute for later-head hosted validation.
- Source credential payload logging and decoder-input echo were reproduced with synthetic canaries.
  The [focused regression/fix](provider-log-privacy.md) merged via #470 at
  `e4ae20acec3c77be7c09616ce7c7cc05a65dc543`, after all seven checks passed its exact PR head.
- Legacy dynamic registration/token response-body logging was also reproduced using an intercepting
  in-memory HTTP transport. The [focused correction](provider-response-privacy.md) closes rejected replies
  without reading their potentially unbounded bodies. Both real success paths retain positive regression
  controls; the complete models race suite passed. PR #471 merged at
  `0c175f744099c5b10479f27571eec5c8347ce9bb` after all seven checks qualified its exact head;
  exact-main run 42553276768 also succeeded.
- Final bridge integration found that raw Gin contexts do not provide request lifetime by default,
  while globally enabling fallback is unsafe when SQL retains pooled request objects. That global trial
  was rejected after a native encrypted identity test reported a race. Native authentication/account calls
  now use stable request contexts and a copied server-authenticated UUID/username, preserving cancellation
  without pooled Gin lifetime. Native race/vet, snapshot-context tests, full non-race web/handler/middleware,
  desktop Node and full Angular tests passed. Broader race attempts were incomplete and found legacy manual
  import pool races; an exact-main compiler overlay independently reproduces them (56.714s). Pi owns
  [#474](https://github.com/chartrove/chartrove/issues/474) for that next bounded repair; it remains a
  production-readiness gap rather than being hidden behind green non-race CI. Pi owns its local
  `task/request-context-isolation` branch in the canonical single checkout. The first bounded
  [correction and evidence](request-context-isolation.md) now gives manual/related imports immutable
  verified-owner job contexts, preserving the prior detached job lifetime. The unchanged source/graph
  races pass (57.142s), privacy control passes (27.848s), and the complete web race suite passes (639.873s).
  Full-suite findings also led to stable source-access/deletion and OIDC SQL boundaries; full handler and
  middleware race pass after fixing fixtures to supply actual verified UUIDs/requests (550.420s / 1.703s).
  Native desktop graph race also passes. Other legacy web-to-SQL callers still require assessment; passing
  these suites is not global context, GUI, operational identity or independent recovery certification.
- Standalone factory fallbacks still permit unencrypted SQLite and wildcard HTTP listening. Deployment
  configuration and secure-default acceptance require reassessment; the desktop already uses private
  encrypted storage and no application API TCP listener.
