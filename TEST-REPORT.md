# Local validation report

Date: 2026-11-29 (JST). Validation used local Node/Vite, not Docker.

## Automated checks

| Check | Result |
| --- | --- |
| `npm run build` | Passed |
| `npm test` | 20 passed, 0 failed; full output saved automatically in `test-report.txt` |
| Existing room/protocol, world determinism, vehicle, plank and winch regressions | 15 passed |
| New deployment HTTP/WebSocket integration and freshness tests | 5 passed |
| `git diff --check` | Passed |
| Offline production dependency audit | Reported 0 vulnerabilities; current advisory coverage not established |

## Browser checks

Tested in the integrated browser against `npm run dev` at `http://localhost:5173`.

| Scenario | Result |
| --- | --- |
| Online expedition entry and room welcome | Passed |
| Tour automatically shown on first successful entry | Passed |
| Tour Next, Back and all six steps | Passed |
| Completion preference persists; subsequent offline entry does not repeat tour | Passed |
| Menu tour replay starts at step one; Escape closes it | Passed |
| Offline expedition entry | Passed |
| Journal and upgrades tab; map opening/closing | Passed |
| Version visible on entry and HUD | Passed |
| Entry input/select/checkbox icons and fit at 390 x 844 | Passed |
| Driver name preference survives changes | Passed |
| No emoji in rendered UI text | Passed |
| Simulated changed deployment reloads and resumes online room/region | Passed |
| Driver preferences and completed-tour flag survive deployment reload | Passed |

An initial update-resume browser check inspected the new document before its modules had
initialized. Repeating it with an explicit game-ready wait passed. During development
server hot restart a transient version HTTP 502 was surfaced as a warning; checks
recovered without falsely reloading the page.

A full run during an active 3D browser capture hit the HTTP fixture's original 10-second
startup limit. The fixture now allows 30 seconds, includes startup output in failures
and safely cleans up exited processes. The final full run passed all 20 tests.

Screenshots captured: mobile entry and desktop onboarding/game UI.

## Predeployment security review

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| - | None found | - | - | No high-confidence vulnerabilities found in the reviewed changes | - |

- Read-only security review completed; no files edited by the reviewer.
- 27 tracked JavaScript files passed syntax checks at review time.
- 12 isolated loopback HTTP/WebSocket probes passed: non-public files, malformed paths,
  HTTP methods, security headers, name sanitization, room isolation and invalid payloads.
- Installed dependency inventory completed offline; lockfile dependencies had exact
  versions, integrity metadata and HTTPS registry URLs.
- No code or secrets were submitted externally. The isolated security helper was stopped.

## Deployment limits and required checks

Docker was not built or run locally, as requested. No production deployment was attempted.
Before deploying, verify current dependency advisories in an approved environment, TLS,
proxy cache headers, WebSocket upgrades, the existing external `tunnel_net`, and the
container's port-80 health check on the deployment host. Preserve the `gamedata` volume
and set a fresh `GIT_COMMIT` for each build.
