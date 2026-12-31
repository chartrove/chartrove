# Chartrove direct SMART connections

Chartrove is an independent fork of Fasten Onprem. This host foundation adds public SMART authorization without using Lighthouse, Fasten's client registrations, or bundled provider definitions. It does not change Fasten attribution or existing storage.

[The Rust plan](https://github.com/chartrove/chartrove/issues/510) retains independently owned SMART-on-FHIR as a core objective. The first encrypted synthetic slice runs without provider registration. [The Epic qualification strategy](https://github.com/chartrove/chartrove/issues/430) starts with packaged native macOS on Apple Silicon and then covers the container target. The boundaries below describe the existing Go/Wails reference and its acceptance evidence.

## Supported boundary

- Go owns discovery, S256 PKCE, authorization state, token exchange, and Patient retrieval.
- The native host opens the system browser. The temporary callback listens only on `127.0.0.1` at the explicitly registered port and path. It closes after authorization, cancellation, timeout, browser failure, or shutdown.
- Provider endpoints are pinned in an operator-supplied public profile. Discovery must advertise public standalone authorization, authorization-code grants, and S256 without plain PKCE. Discovery endpoints must match the pins. HTTP redirects are not followed.
- Only read-only patient scopes are accepted. The token grant must include Patient read permission. OpenID identity scopes, offline access, confidential clients, and client secrets are unsupported in this increment.
- Provider credentials stay in Go memory. Connection summaries contain an opaque local ID, provider ID, Patient ID, expiry and backend-verified local owner; no provider tokens or verifier. Disconnect forgets credentials and cancels active reads. Expired credentials are rejected and purged when accessed; shutdown clears all connections.
- Patient retrieval is bounded to 2 MiB, verifies resource type and authorized Patient ID, and returns JSON without writing it to a database. It does not use the legacy credential API or its logging path.

The desktop Sources screen lists explicitly configured direct providers separately from the legacy Epic sandbox flow. Connect opens the system browser, then shows the authorized Patient's name, ID, birth date, gender, and provider origin. Preview does not save a record. Import Patient explicitly saves a manual snapshot; discard, cancellation, and leaving the screen release the in-memory session. An unsuccessful import can be retried from the preview.

Snapshots are scoped to the local account, normalized FHIR base URL, and Patient ID. Reimporting a completed snapshot returns the existing source without overwriting it; identical Patient IDs from different origins remain separate. An incomplete import can be retried. Source details identify the provider and origin and explain that snapshots do not automatically synchronize or reconnect. Only one Patient is imported, not a full clinical chart. The optional multipart `smart_origin` metadata is validated by the backend, and direct snapshot uploads are bounded to 3 MiB. Patient payloads are not logged by the HTTP interceptor.

A successful local protocol test is not production approval or a live independent Epic test.

## Explicit registration configuration

Omitting `--smart-provider-config` disables direct connections and performs no catalog-file reads. No default registration, discovery URL, or Fasten fallback is supplied. An explicit file must be a JSON array of profiles. Unknown fields, including client secrets, are rejected.

Create a separate configuration using your own approved registration. This example deliberately uses an invalid example domain and is not a working registration:

```json
[
  {
    "id": "epic-example",
    "display": "Example hospital (Epic)",
    "fhir_base_url": "https://institution.invalid/api/FHIR/R4",
    "issuer": "https://institution.invalid/oauth2",
    "authorization_endpoint": "https://institution.invalid/oauth2/authorize",
    "token_endpoint": "https://institution.invalid/oauth2/token",
    "client_id": "CHARTROVE_OWN_CLIENT_ID",
    "redirect_uri": "http://127.0.0.1:49152/chartrove/callback",
    "scopes": ["launch/patient", "patient/Patient.read"]
  }
]
```

Use the institution's actual approved endpoints and issuer. Discovery requests include `Epic-Client-ID`; Epic can return client-specific metadata. Select scopes compatible with the registration and server (for example, `patient/Patient.r` for SMART v2). Provider and token URLs require HTTPS. Callback ports must be explicit, unprivileged, and available. Only IPv4 literal loopback callbacks are supported in this increment; HTTPS application links and arbitrary redirect ports are not implemented.

For synthetic testing, launch the extracted test app executable with an explicitly fresh data directory:

```sh
/path/to/Chartrove.app/Contents/MacOS/chartrove \
  --data-dir /path/to/fresh-test-directory \
  --unencrypted \
  --smart-provider-config /path/to/chartrove-smart-providers.json
```

The unencrypted option is for disposable synthetic testing. Do not supply an existing data directory to validate this foundation. No configuration is read from or written to `healthit.yaml`.

## Host API

Wails service identifier: `github.com/karamhouse/fasten-desktop/internal/shell.SMARTService`. Existing Fasten module identifiers remain for compatibility.

| Method | Behavior |
| --- | --- |
| `Providers()` | Lists configured public provider summaries; empty by default |
| `Connect(providerID, localToken)` | Verifies the local application session before/after authorization, then returns a provider-credential-free summary bound to its immutable local owner |
| `Cancel(providerID)` | Cancels the pending authorization for that provider |
| `ReadPatient(connectionID, localToken)` | Rechecks the active owning local identity before/after I/O; returns the authorized Patient JSON without importing it |
| `ReadClinicalSnapshot(connectionID, localToken)` | Same owning-identity checks around the bounded Patient/Observation reader; returns raw collection text without importing it |
| `Disconnect(connectionID)` | Cancels active reads and forgets local credentials; does not claim remote token revocation |

All methods require the trusted main application window. Authentication windows and calls without a window context are rejected. Callers cannot supply arbitrary request URLs or provider tokens. Connection and reads take the existing local application's JWT, which the embedded backend verifies; browser claims alone never authorize data. Cleanup remains available after local logout/expiry. See the [identity-scoped bridge receipt](../docs/maintenance/scoped-smart-bridge.md). The browser callback accepts only GET, the registered Host/path, one matching unpredictable state, and one unambiguous code or denial; an issuer parameter, if present, must match the profile. Replays are rejected. Callback bodies never echo codes or errors.

## Validation and remaining work

The [bounded Observation reader](../docs/maintenance/direct-smart-observation-reader.md)
has an identity-scoped native bridge. The [clinical Sources UI](../docs/maintenance/clinical-import-ui.md)
adds bounded Patient/Observation preview and explicit receiving-profile confirmation. The
[atomic store](../docs/maintenance/clinical-snapshot-persistence.md) and
[owner-confirmed API](../docs/maintenance/clinical-snapshot-api.md) have separate source evidence.
Packaged native clinical import, restart, changed repeat import and authorized provider operation
remain acceptance gates. [Authentik authentication and recovery](https://github.com/chartrove/chartrove/issues/425)
have a separate qualification path.

For interactive native UI testing without a provider account, use `--smart-ui-test --unencrypted --data-dir <fresh-empty-directory>`. This mode refuses an omitted or nonempty data directory, a provider configuration, or simultaneous smoke mode before opening storage. It supplies three clearly labeled synthetic providers with a private local TLS trust root and a controlled authorization driver. Two providers deliberately share a Patient ID; the third delays authorization for cancellation testing. The driver can contact only that fixture and its exact minted callback URLs. This mode does not open the system browser or validate a live Epic registration. Normal startup does not enable these providers or change system trust settings.

`go test -race ./internal/smart ./internal/shell ./internal/host -count=1` exercises a real local TLS synthetic provider, including the PKCE challenge/verifier, registration binding, callback validation/replay, token exchange, Patient identity, redirects, denial, cancellation, timeout, expiry, and window restrictions. No real Epic account or existing database is used by those tests. Native `--smoke-test` adds Wails service registration and disabled-provider checks and requires a fresh database and no direct provider profiles.

From the repository root, `go test -race ./backend/pkg/web/handler -run TestSMARTImport -count=1 -timeout=180s` checks origin separation, repeat confirmation, concurrent confirmation, failed-write retry, malformed metadata, oversized snapshots, and isolation from later plain manual imports using fresh synthetic databases.

On October 27, 2026, the packaged Sources UI was exercised with the local TLS fixture and fresh databases: preview and discard, explicit import and resource viewing, unchanged repeat imports, two origins sharing a Patient ID, cancellation, screen teardown, normal quit, and persistence after restart. The final package also verified the text-only Patient name and missing-address display fallback. Normal restart without test mode showed no configured direct providers while retaining the imported snapshot. These observations validate the native UI and local protocol boundary, not live Epic authorization or production interoperability.

Before production, obtain Chartrove-owned Epic registrations and verify the accepted callback at intended institutions. Validate clinical resources and larger payloads separately, then design Keychain persistence, refresh/DCR, remote revocation, and additional vendors. Never embed a shared confidential-client secret. No provider agreements, accounts, production registrations, or real-record trials were initiated by this implementation.

References: [SMART App Launch](https://hl7.org/fhir/smart-app-launch/STU2.2/app-launch.html), [SMART discovery](https://hl7.org/fhir/smart-app-launch/STU2.2/conformance.html), [native OAuth](https://www.rfc-editor.org/rfc/rfc8252.html), [Epic app documentation](https://fhir.epic.com/Documentation?docId=patientfacingfhirapps&section=AutomaticClientDistribution).
