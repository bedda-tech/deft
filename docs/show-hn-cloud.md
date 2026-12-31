# Show HN, cloud-mode version (launch version while the on-device proof is open)

Every claim here matches the README as of 24 Dec 2026 (commit 61d0fd5) and the code on main. The on-device version is kept separately in `docs/show-hn-ondevice.md`.

**Title:** Show HN: Deft – Open-source AI phone agent for Android (cloud model today)

**Body:**
Deft is an open-source Android app, built on three React Native libraries, that controls your phone from a spoken or typed command. The screen is read through Android's AccessibilityService, a cloud model you choose decides the next step, and the app taps, types, or swipes. It repeats until the task is done.

What runs where:
- Phone control runs on the device. Nothing runs from a computer; no ADB, no root.
- The reasoning step uses a cloud model with your own API key: Claude through OpenRouter today, with OpenAI and Anthropic keys also supported. The key is stored on the phone. The screen text the agent reads is sent to that provider when you use one.
- On-device Gemma 4 (E2B and E4B) runs through ExecuTorch. It is in beta and is not the default path yet.
- Watchdog mode: `/watch every 15m: <condition>` runs the agent on a schedule and notifies you when the condition holds. The minimum interval is 15 minutes. It only fires while Deft's foreground notification is alive, so aggressive battery managers can stop it.

The demo GIF is a real 33-second run, "Open Settings and turn on dark theme", unedited apart from the trim, on an x86_64 emulator with the cloud model. The APK on the releases page is v1.4.5 (31 July). [Only if v1.4.6 is not out at launch: the demo build includes changes that are not in that APK yet.]

The hardest parts were thread safety between the AccessibilityService and the React Native bridge, a tool-call parser that accepts XML, JSON code blocks, and bare JSON because models format calls differently, and the hardware bitmap to ARGB copy needed before a screenshot can be PNG-encoded.

Three libraries, all MIT:
- react-native-accessibility-controller: TurboModule bridge to AccessibilityService (read the UI tree, tap, swipe, type, stream events)
- react-native-executorch (fork): Gemma 4 E4B and function calling on top of Software Mansion's ExecuTorch bridge
- react-native-device-agent: the agent loop

github.com/bedda-tech/deft

---

**Notes for whoever posts it (not part of the post):**
- Do not write "fully on-device", "no cloud", or "100% local". Those are the lines the README dropped on 24 Dec.
- Do not quote a 30-second or 1-minute watchdog interval. The README examples still show them, but main rejects anything under 15 minutes (`b8db45e`, `MIN_WATCHDOG_INTERVAL_MS`). The README must be fixed before launch; see `docs/release-v1.4.6-plan.md`.
- The bracketed sentence about the demo build comes out if v1.4.6 is published before posting.
