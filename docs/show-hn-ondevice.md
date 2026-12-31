# Show HN, on-device version (kept for use only if the on-device proof passes)

Verbatim copy of the "Hacker News Post Draft" from `docs/tweet-threads.md` (lines 263-283), as it was on main on 31 Dec 2026. Not for launch in cloud mode.

**Known conflicts with the README and main before this can be used** (do not post without fixing):
- Says "no cloud" and "Gemma 4" as the running model. The README now says the cloud model is what works today and on-device Gemma 4 is still being proven.
- Says the APK on GitHub Releases is the beta build. The latest release is v1.4.5 (31 July 2026).

**Title:** Show HN: Deft – Fully on-device AI phone agent for Android using React Native

**Body:**
I built an open-source ecosystem of React Native libraries that enable a local LLM (Gemma 4) to read any Android app's UI and take actions — no cloud, no ADB, no root.

Three libraries:
- react-native-accessibility-controller: TurboModule bridge to Android's AccessibilityService. Lets you read any app's UI tree, tap nodes, dispatch gestures, and stream events from TypeScript.
- react-native-executorch (fork): Adds Gemma 4 E4B support with function calling to Software Mansion's ExecuTorch bridge.
- react-native-device-agent: The agent loop. Reads the screen, sends it to the LLM, parses tool calls, executes actions, repeats.

Deft is the consumer app that puts it together: chat interface, real-time overlay, model download, settings.

The hardest parts: thread safety between the AccessibilityService (main thread) and React Native bridge (background thread); building a tool-call parser that handles XML, JSON code blocks, and bare JSON because LLMs are inconsistent; the hardware bitmap → ARGB copy dance required for PNG encoding screenshots from AccessibilityService.

Beta APK on GitHub Releases. All MIT licensed.

github.com/bedda-tech/deft

---
