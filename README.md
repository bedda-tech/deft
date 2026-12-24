<p align="center">
  <img src="./assets/deft-logo.png" alt="Deft" width="180" />
</p>

<div align="center">
  <h1 align="center" style="display:inline-block">Deft
  </h1>
</div>


[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![build](https://img.shields.io/github/actions/workflow/status/bedda-tech/deft/ci.yml?branch=main)](https://github.com/bedda-tech/deft/actions)

**On-device AI phone agent for Android.** Control your phone with natural language. Today the agent reasons with a cloud model (Claude through OpenRouter); fully on-device inference with Gemma 4 is still being proven and is not yet the verified path.

Deft is the consumer app that combines three open-source React Native libraries into a single experience: speak a command, and an LLM reads the screen, reasons about the task, and executes actions on your behalf.

<p align="center">
  <img src="docs/demo.gif" alt="Deft agent opening Settings and turning on dark theme" width="280" />
</p>

<p align="center"><sub>A real 33-second agent run: "Open Settings and turn on dark theme", unedited apart from the trim. Recorded on an x86_64 Android emulator with the cloud-model path (Claude Sonnet 5.5 through OpenRouter); the on-device Gemma model is not used in this recording. Development build with fixes that land in the next release.</sub></p>

---

## How It Works

![Deft Architecture](assets/architecture.svg)

> Full diagram source: [docs/architecture.md](docs/architecture.md)

1. You speak or type a command in the chat UI
2. If voice mode is on, Whisper STT (on-device) transcribes your speech
3. `react-native-device-agent` reads the current screen via the Android accessibility tree
4. The LLM decides what action to take: a cloud model today, or on-device Gemma 4 once that path is proven
5. The action is executed — tap, swipe, type, navigate, or anything else
6. The agent observes the result and repeats until the task is complete
7. Agent responses are read aloud via Kokoro TTS when voice mode is enabled

Phone control (reading the screen and performing actions) happens on-device through the Android AccessibilityService. Inference currently runs on a cloud model that you configure with your own API key in Settings; when that is the case, the screen text the agent reads is sent to that provider. On-device Gemma 4 inference is being proven on real devices and has not yet passed our launch checks.

## Features

- **Chat interface** -- talk to your phone agent via text or voice
- **Live screen overlay** -- see what the agent is doing in real-time
- **Task history** -- review past agent sessions
- **Cloud model (works today)** -- Claude via OpenRouter, the path shown in the demo above; OpenAI and Anthropic are also supported as cloud providers
- **On-device Gemma 4 (in progress)** -- E2B (faster) and E4B (smarter) run locally once proven on a device; not yet the default path
- **Onboarding** -- guided setup for AccessibilityService permissions and model download
- **Onboarding** -- guided setup for AccessibilityService permissions and model download

## Watchdog Mode

Watchdog Mode runs the agent on a schedule, checking a condition and acting on it automatically — even when the app is in the background.

### Commands

```
/watch every 5m: Is the Uber ETA under 3 minutes?
/stopwatch
/pausewatch <id>
/resumewatch <id>
```

- `/watch every <interval>: <condition>` — schedule a periodic check. The agent wakes up, reads the screen, evaluates your condition, and fires a notification when it's met.
- `/stopwatch` — list active/paused watchdogs (with last-check time and tick count). `/stopwatch <id>` cancels one.
- `/pausewatch <id>` — pause an active watchdog without losing its config.
- `/resumewatch <id>` — resume a paused watchdog.

### Interval examples

| Command | Description |
|---------|-------------|
| `/watch every 30s: Is the download finished?` | Poll every 30 seconds |
| `/watch every 5m: Is the Uber ETA under 3 minutes?` | Check every 5 minutes |
| `/watch every 1m: Has the price dropped below $200?` | Monitor a price |
| `/watch every 2m: Did my package status change?` | Track shipping updates |

### How it works

- **Stays alive when backgrounded** — a foreground service holds the process and shows a persistent notification while the watchdog is active. This is best-effort, not Doze-resistant scheduling (no Android WorkManager): ticks only fire while that foreground notification is alive, and aggressive OEM battery managers (MIUI, Samsung, etc.) can still kill it. If checks stop firing, disable battery optimization for Deft.
- **Persists across restarts** — watchdog schedules are saved to AsyncStorage and restored on app launch. If the app is force-quit, active watchdogs resume automatically.
- **Multiple watchdogs** — you can have several `/watch` commands running simultaneously. Each has its own interval and condition.

### Use cases

- Wait for an Uber/Lyft to arrive (ETA under 2 minutes → alert)
- Monitor a download and notify you when it's done
- Track a price on a shopping app and alert when it drops
- Watch for a flight status change
- Poll a chat app and respond when a specific message arrives

### Command syntax

The `/watch` command follows this format:
```
/watch every [interval] : [condition]
```

Where:
- **[interval]** is the time between checks (supports seconds, minutes, or hours)
  - Examples: `30s`, `5m`, `1h`
- **[condition]** is a natural language description of what to watch for
  - Examples: "Uber ETA under 3 minutes", "price below $200", "package status changed"

### Notification system

When a watchdog condition is met, Deft will:
1. Show a notification with the task description
2. Display the result in the chat interface
3. Cancel the watchdog automatically

### Managing watchdogs

- `/stopwatch` - list active/paused watchdogs, each showing its ID, task, last-check time, and tick count (`N/maxTicks`)
- `/stopwatch [ID]` - cancel a specific watchdog by ID (shown when starting a watchdog, and in the `/stopwatch` listing)
- `/pausewatch [ID]` - pause a watchdog without cancelling it; its config and tick history are kept
- `/resumewatch [ID]` - resume a paused watchdog

## Screenshots

See the [latest release](https://github.com/bedda-tech/deft/releases/latest) on GitHub.

## Download

Download the latest APK from [GitHub Releases](https://github.com/bedda-tech/deft/releases/latest). Sideload it on your Android device (API 30+).

## Getting Started

### Prerequisites

- Node.js >= 18
- Android device or emulator (API 30+)
- Expo CLI (`npm install -g expo-cli`)

### Install

```bash
git clone https://github.com/bedda-tech/deft.git
cd deft
npm install
```

### Run

```bash
# Start the dev server
npm start

# Run on Android
npm run android
```

### Enable Accessibility Service

After installing, you need to enable the Deft accessibility service:

1. Open Android Settings > Accessibility
2. Find "Deft" in the list
3. Toggle it on and confirm

### Download the Model

On first launch, the app will prompt you to download the Gemma 4 model (~2.5GB). This is a one-time download stored locally on your device.

## App Structure

```
deft/
  App.tsx                          # Root: onboarding gate + tab navigation
  app/
    chat/ChatScreen.tsx            # Chat UI with voice input and agent status
    history/HistoryScreen.tsx      # Past agent sessions with expandable rows
    settings/SettingsScreen.tsx    # Model selection, cloud config, loop settings
    onboarding/
      WelcomeScreen.tsx
      PermissionsScreen.tsx        # Accessibility service setup
      OverlayPermissionScreen.tsx  # SYSTEM_ALERT_WINDOW permission
      ModelDownloadScreen.tsx      # Download Gemma 4 with progress bar
      ReadyScreen.tsx
  src/
    agent/
      agentBridge.ts              # Drives AgentLoop, streams events to chatStore
      llmBridge.ts                # Singleton for on-device generate functions
    components/
      AgentOverlay.tsx            # Floating overlay showing live agent actions
      ScreenPreview.tsx           # Real-time accessibility tree visualisation
    store/
      agentStore.ts               # Running state (isRunning, currentStep)
      chatStore.ts                # Current session messages
      historyStore.ts             # Persisted sessions (AsyncStorage, max 100)
      onboardingStore.ts          # One-time completion flag
      settingsStore.ts            # User preferences with AsyncStorage persistence
```

## Tech Stack

- **Expo** + React Native (New Architecture) — plain App.tsx navigation, no Expo Router
- **Lightweight pub/sub stores** — no Zustand, no Redux; simple `Set<listener>` pattern
- **react-native-accessibility-controller** for screen reading and actions
- **react-native-executorch** for on-device Gemma 4 inference
- **react-native-device-agent** for the agent orchestration loop
- **expo-speech-recognition** for voice input
- **@react-native-async-storage/async-storage** for settings and history persistence

## Deft Ecosystem

| Package | Description |
|---------|-------------|
| [react-native-accessibility-controller](https://github.com/bedda-tech/react-native-accessibility-controller) | Android AccessibilityService for React Native |
| [react-native-device-agent](https://github.com/bedda-tech/react-native-device-agent) | Agent loop connecting LLM to phone control |
| [react-native-executorch](https://github.com/bedda-tech/react-native-executorch) | On-device LLM inference (Gemma 4) via ExecuTorch |
| [deft](https://github.com/bedda-tech/deft) | The consumer app combining all three (this repo) |

## Distribution

- **F-Droid** (open source Android store)
- **GitHub Releases** (direct APK download)
- **Google Play** (planned)

## Contributing

Contributions are welcome. For lower-level changes (gesture APIs, accessibility tree, LLM providers), contribute to the individual library repos. This repo is for app-level features: UI, onboarding, settings, and model management.

**Setup**

```bash
git clone https://github.com/bedda-tech/deft.git
cd deft
npm install
npm start
```

You need an Android device or emulator (API 30+) with developer mode enabled. On first run, the app will prompt you to enable the Deft AccessibilityService and download the Gemma 4 model (~2.5 GB).

**Guidelines**

- TypeScript strict throughout -- no `any`, no type assertions without a comment
- Use pub/sub stores (`src/store/`) for all shared state; keep side effects in `src/agent/`
- Add new tabs/screens under `app/` and wire them in `App.tsx`
- Test onboarding changes on a real device; emulators skip some accessibility flows
- Open an issue before starting large changes

**Related Repos**

- [react-native-accessibility-controller](https://github.com/bedda-tech/react-native-accessibility-controller) -- screen reading, gestures, global actions
- [react-native-device-agent](https://github.com/bedda-tech/react-native-device-agent) -- agent loop and LLM providers
- [react-native-executorch](https://github.com/bedda-tech/react-native-executorch) -- on-device Gemma 4 inference

## License

MIT
