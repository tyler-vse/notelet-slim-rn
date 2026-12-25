# Notelet Slim RN playground

This is the Google Play demo for the Notelet Slim RN What's New sheet (`com.setsynccentral.noteletslimrn`). Version stays `1.0.0`.

The original `example/` tree was local-only and was not in the public GitHub clone. This playground was rebuilt from the Play listing and store screenshots, then wired to the current library in this repo.

## Run

```bash
cd example
npm install
npx expo run:android
```

iOS can also be built from this Expo app. The published demo is Android-only.

## Age range

At launch the app asks Google Play, or Apple on iOS, for an age range only when the platform says that request is required. It stores only the age bracket on the device. It does not send the bracket anywhere, does not change what anyone can see or do, and never asks anyone to type or change their age.

The What's New sheet explains why the app now asks.
