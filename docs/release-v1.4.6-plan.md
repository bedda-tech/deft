# v1.4.6 release plan (task #23685)

Checked on origin/main at `87da87a`, 31 Dec 2026. Nothing was built, tagged, released or posted.

## 1. What is on main since v1.4.5

`v1.4.5` is `d5f68fb`. Main is 28 commits ahead (`git rev-list --count v1.4.5..origin/main`). The 28 commits, grouped by effect on the APK:

**Changes in the app or the agent (user-visible or runtime):**
- `2907cd1` feat(history): swipe-to-delete on session rows (31 Jul)
- `0469188` feat(history): Copy button on each session row (31 Jul)
- `88a85e1` fix(deps): add missing `react-native-gesture-handler` (31 Jul). Swipe-to-delete imported it without declaring it, which broke CI typecheck on main.
- `ed1857f` feat(agentBridge): haptic feedback on action execution
- `f3c07f9` Add device RAM guard before on-device model load (on-device path only)
- `7ae5a59` fix(watchdog): carry `lastResult` across ticks so status-change conditions work
- `11050df` fix(watchdog): cap concurrent active watchdogs at 3
- `8ca0000` fix(watchdog): word boundary on the unit regex, so "minutes" is not read as a unit
- `fab76c7` feat(watchdog): `/pausewatch` and `/resumewatch` chat commands
- `b8db45e` watchdog: **15-minute minimum interval for `/watch`** (29 Oct). Shorter intervals are rejected. The README still shows `/watch every 30s` and `/watch every 1m`, which main no longer accepts.
- `a1e344b` type-only change to `WhisperHandle.recording`

**Dependency and build changes:**
- `b3b91cf` deps: `react-native-device-agent` pinned to npm `1.3.0` and `react-native-accessibility-controller` to npm `1.4.1`. At `v1.4.5` both were `file:../` sibling checkouts. **A v1.4.6 APK is built from different library code than v1.4.5, so this is a release risk to check, not a formality.** `react-native-executorch` is still `file:`.
- `a4051b7` and `321e09c`, `a243e78`: F-Droid decision and notes (docs only)

**Docs, tests, JSDoc and README (no APK change):** `9cb30f8`, `61d0fd5`, `38bc257`, `5fac315`, `41c2019`, `aed5a35`, `ddb268b`, `8eac472`, `11b5486`, `7dbee31`, `f4648e4`, `ecc8153`, `b4d45a0`, `91b927e`, `8066ad4`, `f24eaaa`, `7d2174c`, `a243e78`, and the `Merge agent run` commits.

Unreleased in `CHANGELOG.md`: only the 15-minute watchdog floor. The other 27 commits have no CHANGELOG entry.

## 2. Which fixes the demo GIF needs

The README says the GIF "uses fixes that land in the next release", but it does not name them, and the GIF commit (`9cb30f8`, 26 Nov) does not record the build's SHA. What the repo does show:
- The GIF was committed on 26 Nov at 18:28 UTC. The last source commit before it is `b3b91cf` (26 Nov, 07:09 UTC). No source commit touches `src/` or `app/` after that. So the most likely build is **main at `b3b91cf`**, and the GIF needs the source changes between `v1.4.5` and `b3b91cf`. That is the list in section 1, minus the docs.
- The GIF flow is a cloud-model task that opens Settings and toggles dark theme. It uses the chat, the agent loop, the overlay and the cloud provider. `agentBridge.ts` (haptic) and the `b3b91cf` dependency pins are on that path. The watchdog and history changes are not.
- **Not confirmed:** which of these the GIF's build actually had. Confirm with whoever recorded it, or rebuild main at `b3b91cf` and rerun the GIF task. If the rerun matches the GIF, the GIF needs no more fixes than what is on main through `b3b91cf`.

Hard blocker for launch, separate from the APK: the README's watchdog examples (`30s`, `1m`, `2m`) contradict the 15-minute floor. Fix the README before launch. I did not fix it here (not in the task scope).

## 3. What a v1.4.6 release requires

Source of the rules: `projects/beddatech/PROTOCOLLO-TEST-BUILD.md` (v1.0, in force; it names Deft explicitly). Checked against this repo and `~/oliver/ops`:

**Fase A (before the build): regression**
1. **`projects/deft/REGRESSIONE.md` does not exist.** The protocol says to write it before the next build. Nothing else can start until it exists.
2. Freeze the branch: no new features, only fixes for serious defects.
3. Run the full regression on the exact commit to be built and write `projects/deft/builds/PRE-<sha>.md`: a `Commit: <sha>` line, then one table row per item (PASS, FAIL or NOT TESTED, with the reason). A PASS that cites another commit is rejected.
4. `ops/pre-build-gates.sh` has entries only for `crowdia` and `vitale-barber`. **Deft is not wired in.** Add it before relying on it.
5. Any change after the regression re-runs the changed area, its neighbours and the smoke test.

**Fase 0 (after the build): gates**
- `ops/build-gates.sh` is written for EAS builds, with iOS items (TestFlight, App Store Connect). Deft ships an Android APK by tag: `.github/workflows/release.yml` runs on push of `v*` tags and uploads with `softprops/action-gh-release`. **Decision for Oliver:** which Fase 0 items apply to an APK (signing, manifest, package id, permission texts), and who records the verdict.

**Fase 2: Collaudo on a physical phone**
- The protocol asks for a real phone, not an emulator. No physical Android device is currently available for Deft (see #21902 and the strix-halo note in PULSE.md).
- Minimum list for Deft: (A) first launch: accessibility and overlay onboarding, no crash; (B) install v1.4.6 over v1.4.5: keeps the API key, history and settings; (C) short run: the GIF task "Open Settings and turn on dark theme" with the cloud model; `/watch every 15m` is accepted and `/watch every 5m` is rejected; `/stopwatch` cancels it.

**Fase 3: sending**
- No release without an "Approva" card from Matt or Oliver for that exact commit. Pushing the `v1.4.6` tag starts the release workflow, so the tag is the point of no return. Do not push it without the card.

**Release steps still to do (none done here):**
- Bump `package.json` from `1.4.5` to `1.4.6`.
- Move the CHANGELOG `Unreleased` section into `[1.4.6]`, and add entries for the user-visible changes in section 1.
- Decide on the `b3b91cf` npm pins before tagging (section 1).
- Tag `v1.4.6` and let the release workflow build the APK.

## Launch texts
- Cloud-mode dev.to article: `docs/article-devto-cloud.md` (copied from `docs/article-devto.md`; `docs/article-devto-final.md` is not on main, it lives only in `~/oliver/projects/deft/docs/`). No dev.to frontmatter yet.
- Cloud-mode Show HN: `docs/show-hn-cloud.md`.
- On-device Show HN, kept for the case that #22694 passes: `docs/show-hn-ondevice.md`. Its article counterpart is `docs/article-devto.md`, which still says "no cloud" and "30-second watchdog" and needs the same fixes as the cloud article before use.
