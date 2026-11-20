# Not_name_fit_app

Recovery and accumulated-fatigue coach for LatAm (Android closed beta).

Spanish-first product: daily recovery index (0–100) from sleep, training load, check-in, and lightweight nutrition adherence — offline-first, with an optional AI coach.

> Placeholder name until brand is finalized.

## Monorepo layout

```
front/      Expo (React Native) — TypeScript client
back/       FastAPI — hexagonal Python backend
rulesets/   Shared recovery-index JSON + parity fixtures
planing/    Product / architecture docs
```

## Prerequisites

- Node.js 22+ and [pnpm](https://pnpm.io/) 9+
- Python 3.12+ and [uv](https://github.com/astral-sh/uv)
- Docker o Podman (opcional, para Postgres local)
  - Fedora: `sudo dnf install podman-compose` y luego `make up`
  - Docker: `docker compose` o plugin `docker-compose`
- JDK 21 (or 17) **with `javac`** for Android builds — Fedora: `sudo dnf install java-21-openjdk-devel` (the JRE alone fails with `does not provide the required capabilities: [JAVA_COMPILER]`)
- Android SDK + an AVD (see [Run on Android Emulator](#run-on-android-emulator-pc))

## Local dev — one command

[`scripts/dev-local.sh`](scripts/dev-local.sh) brings up the whole stack:

```bash
make dev                          # or: bash scripts/dev-local.sh
```

What it does, in order:

1. Checks `uv`, `pnpm`, `adb` and finds a JDK 21/17 with `javac` (sets `JAVA_HOME`)
2. Installs deps (`uv sync --group dev`, `pnpm install`)
3. Starts Postgres (`make up`) and runs migrations (`make migrate`)
4. Starts FastAPI on `:8000` in the background and waits for `/health` (reuses it if already up)
5. Boots the emulator if no device is connected (`-memory 2048`) and runs `adb reverse tcp:8000` so the app reaches the API at `localhost:8000` (emulator or USB phone)
6. Builds + installs the dev client (`pnpm android`) the first time, otherwise just starts Metro (`expo start --dev-client --android`)

`Ctrl+C` stops Metro, the backend and the emulator it started. Postgres keeps running — stop it with `make down`.

| Option           | Effect                                                     |
| ---------------- | ---------------------------------------------------------- |
| `--rebuild`      | Force the native build (after adding/updating native deps) |
| `--skip-install` | Skip `uv sync` / `pnpm install`                            |
| `--no-emulator`  | Use a USB device already connected (USB debugging on)      |
| `--avd NAME`     | Emulator to boot (default: `$AVD` or the first listed)     |

Pass options through make with `ARGS`, e.g. `make dev ARGS="--skip-install --rebuild"`.

Logs: `.dev-logs/back.log`, `.dev-logs/emulator.log`. `EXPO_PUBLIC_API_URL` is exported as `http://localhost:8000` and overrides `front/.env`.

> The web target (`pnpm web`) is not supported: `expo-secure-store` has no web implementation and the app stays on the loading skeleton.

## Quick start (manual)

```bash
# Backend
make dev-back

# Frontend (separate terminal)
make dev-front

# Or with Docker Postgres for later sync work
make up          # waits until Postgres is healthy (Podman/Docker)
make migrate     # also waits for Postgres before Alembic

# Reset local DB (drops pgdata volume) after a migration chain mismatch
make db-reset
```

### Backend only

```bash
cd back
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### Frontend only

```bash
cd front
pnpm install
pnpm start
```

## Run on Android Emulator (PC)

One-time setup — install Android SDK command-line tools (no full Android Studio needed) and create an AVD:

```bash
# Download & extract cmdline-tools to ~/Android/Sdk
mkdir -p ~/Android/Sdk/cmdline-tools
curl -fSL -o /tmp/cmdline-tools.zip https://dl.google.com/android/repository/commandlinetools-linux-13114758_latest.zip
unzip -q /tmp/cmdline-tools.zip -d /tmp/cmdline-tools-extract
mkdir -p ~/Android/Sdk/cmdline-tools/latest
mv /tmp/cmdline-tools-extract/cmdline-tools/* ~/Android/Sdk/cmdline-tools/latest/

# Add to ~/.bashrc (or ~/.zshrc)
export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

# Accept licenses, install platform-tools/emulator/system image, create AVD
yes | sdkmanager --licenses
sdkmanager "platform-tools" "emulator" "platforms;android-34" "system-images;android-34;google_apis;x86_64"
avdmanager create avd -n Pixel6_API34 -k "system-images;android-34;google_apis;x86_64" -d pixel_6
```

Every time you want to run the app — prefer `make dev` ([Local dev — one command](#local-dev--one-command)); manual equivalent with Expo Go:

```bash
# Terminal 1 — DB + backend
make up && make dev-back

# Terminal 2 — emulator (-no-location-ui avoids a Qt/Maps webview crash)
emulator -avd Pixel6_API34 -no-audio -no-boot-anim -no-location-ui

# Terminal 3 — Metro, forced into Expo Go mode
# (expo-dev-client is installed, so plain `expo start` expects a custom dev build otherwise)
cd front && npx expo start --go --android
```

## Tests

```bash
make test          # backend + frontend unit/parity
make test-parity   # ruleset parity (Python + TS)
make e2e           # Maestro E2E (Android emulator + Expo running)
make e2e-onboarding-v3   # one command: deps + onboarding v3 flow (dev client)
make e2e-flow-01   # see table below — any e2e-flow-NN via scripts/e2e-local.sh
```

### E2E (Maestro)

**One command (Fedora, dev client `com.notnamefit.app`):** with the Android emulator already running and the dev client installed (`cd front && pnpm android` once), from the repo root:

```bash
make e2e-onboarding-v3
```

Equivalent: `bash scripts/e2e-local.sh` or `cd front && pnpm e2e:onboarding-v3`. The script starts Postgres if needed, API on `:8000`, Metro (`pnpm start:dev`), then runs `.maestro/flows/05-onboarding-v3-minimal.yaml`. Logs: `/tmp/notnamefit-e2e-api.log`, `/tmp/notnamefit-e2e-metro.log`. Flags: `--keep-running`, `--no-up`, `--start-emulator`.

Manual stack (other flows): install [Maestro CLI](https://maestro.mobile.dev/getting-started/installing-maestro), run Metro yourself, then `make e2e` or `cd front && pnpm e2e` (defaults `APP_ID=com.notnamefit.app`).

Onboarding flows use `clearState: true`. With **expo-dev-client**, that reopens the Dev Launcher until Metro connects and may show the dev-menu sheet over Welcome — flows call `_cold-launch-welcome.yaml` to tap the dev server URL, close the menu, then wait for `welcome-start` (cold path: **Welcome** → tap **Start** → Identify).

Override: `APP_ID=host.exp.exponent make e2e` for Expo Go; `TEST_EMAIL=you@example.com` for onboarding flows. Backend dev defaults include `v3_onboarding_minimal=true` (see `back/.env.example`).

**One-shot flows** (`bash scripts/e2e-local.sh [--keep-running] <flow>` or `make e2e-flow-NN`):

| Flow | One-shot | Notes |
|------|----------|--------|
| `01-onboarding-to-today` | `make e2e-flow-01` | v3 default; v2 tail when health check appears |
| `02-log-index-happy-path` | `make e2e-flow-02` | Completes v3 sleep setup gate if needed |
| `03-onboarding-resume` | `make e2e-flow-03` | v3 About You resume (`v3_off` → legacy goal resume) |
| `04-under-18-blocked` | `make e2e-flow-04` | |
| `05-onboarding-v3-minimal` | `make e2e-flow-05` / `make e2e-onboarding-v3` | Beta gate smoke |
| `06-training-setup-to-reveal` | `make e2e-flow-06` | Needs `v3_training_setup`; scroll on PAR-Q |
| `07-strength-locked-until-setup` | `make e2e-flow-07` | |
| `08-health-check-once` | `make e2e-flow-08` | |
| `09-setup-resume` | manual | Depends on `06` |
| `10`–`16` | manual only | Training setup + guided sessions / food F4 |
| `12-emergency-copy-by-region` | `make e2e-flow-12` | Mostly optional steps |

## Documentation

| Doc                                                                | Role                     |
| ------------------------------------------------------------------ | ------------------------ |
| [`planing/PRD.md`](planing/PRD.md)                                 | Product requirements     |
| [`planing/TRD.md`](planing/TRD.md)                                 | Technical decisions      |
| [`planing/implementation-plan.md`](planing/implementation-plan.md) | Build sequence           |
| [`planing/back-schema.md`](planing/back-schema.md)                 | Backend schema & modules |
| [`planing/app-flow.md`](planing/app-flow.md)                       | Navigation & flows       |
| [`planing/ui-ux-brief.md`](planing/ui-ux-brief.md)                 | UI/UX constraints        |
| [`docs/beta-gate-runbook.md`](docs/beta-gate-runbook.md)           | Beta gate QA order       |
| [`planing/beta-gate-progress.md`](planing/beta-gate-progress.md)   | Beta gate Pass/Fail matrix |

## License

Private — all rights reserved.
