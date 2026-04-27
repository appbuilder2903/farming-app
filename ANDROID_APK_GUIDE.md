# crops.ai Android APK Guide

This project is now prepared for Android packaging using Capacitor.

## One-time setup

1. Install Android Studio (includes SDK and emulator).
2. From `src/frontend`, install dependencies:
   - `pnpm install --prefer-offline`

## Build and open Android project

From `src/frontend`:

1. Build and sync web assets to native:
   - `pnpm cap:sync`
2. Open native Android project:
   - `pnpm cap:android`

Android Studio will open. Use **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## For every app update

When you change the web app:

1. `pnpm cap:sync`
2. Rebuild APK from Android Studio.

## Important notes

- App ID is set to `ai.crops.app` in `src/frontend/capacitor.config.ts`.
- PWA files are present (`manifest.webmanifest`, `sw.js`) so install behavior also works in browsers.
- If you want Play Store release builds later, generate a signed APK/AAB in Android Studio.
