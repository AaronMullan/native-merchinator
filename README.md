# Native Merchinator

[![CI](https://github.com/AaronMullan/native-merchinator/actions/workflows/ci.yml/badge.svg)](https://github.com/AaronMullan/native-merchinator/actions/workflows/ci.yml)

**Live demo: [native-merchinator.vercel.app](https://native-merchinator.vercel.app)**, the Expo web build. To run it on a phone, see [Running locally](#running-locally).

A React Native (Expo) app for checking a band's tour merch from your phone: units sold at each past show, predicted sales for upcoming shows, and which items will run out. The numbers come live from Square through [merch-predictor](https://github.com/AaronMullan/merch-predictor), and the table can be shared as an image.

![Tour merch forecast table: one row per item with current stock, units sold at six past shows, and predicted units for upcoming shows in green, or red where the item runs out, with predicted and missed revenue below](docs/screenshots/forecast-table.png)

<sub>Screenshot from the Expo web build with Square sandbox data; on a phone the show columns scroll horizontally.</sub>

<img src="docs/screenshots/ios-simulator.png" width="280" alt="The same forecast running in Expo Go on an iPhone 17 simulator: title, item and stock columns, the first show column, predicted revenue of $3,860 with $690 missed to stock-outs, and a share button">

<sub>The same app in Expo Go on the iOS simulator (iPhone 17), loading the live forecast from merch-predictor.</sub>

This is the mobile half of a pair of companion projects. The Next.js web dashboard, which computes the forecast and manages the Square catalog, is [merch-predictor](https://github.com/AaronMullan/merch-predictor).

## Features

- **Tour forecast table.** One row per merch item (each variation separately), with its current Square stock, units sold at each past show, and predicted units at each upcoming show. Predictions are green when stock covers them and red once the item runs out. Each column header shows the city, date and venue capacity, and the last columns show final stock and revenue lost to stock-outs.
- **Live data.** The app reads merch-predictor's `GET /api/forecast` on launch and on pull-to-refresh, so it shows whatever is in Square right now.
- **Share as image.** On iOS and Android, a share button captures the table as a PNG and opens the native share sheet. The web build hides it, because browsers can't capture a native view.
- **Light and dark mode.** Table rows and text follow the system color scheme.
- **Runs on iOS, Android and web** through Expo.

## Technical highlights

- **Screenshot-to-share pipeline.** `react-native-view-shot`'s `captureRef` renders the table view to a PNG, and `expo-sharing` hands the file to the OS share sheet (`app/index.tsx`).
- **Configurable table component.** `components/Table.tsx` takes a list of column definitions (key, width, optional `renderHeader` and `renderCell` functions) plus row data, so the same component renders any tabular data with custom headers and cells.
- **Thin client over a shared API.** The forecast math lives once, in merch-predictor. This app only fetches and displays it (`lib/forecast.ts`), with loading, error and retry states.
- **Theme-aware styling.** Alternating row colors are picked from `useColorScheme()` with light and dark palettes chosen for contrast.
- **File-based routing.** Screens live under `app/` and use Expo Router with typed routes.

## Tech stack

- React Native 0.79, React 19, TypeScript
- Expo SDK 53, Expo Router
- react-native-view-shot, expo-sharing
- react-native-reanimated, react-native-gesture-handler
- AsyncStorage for the offline copy of the last forecast
- Jest (`jest-expo`) and React Native Testing Library
- ESLint (`eslint-config-expo`), GitHub Actions CI

## Status

The forecast table is the app's only screen, and it is read-only: items are managed in merch-predictor. It has been run in the Expo web build; it has not been tested on a physical device in this version.

## Running locally

Requires Node.js 18+ and npm. By default the app reads the public merch-predictor demo at `https://merch-predictor.vercel.app`. To use another deployment, or one running locally, set `EXPO_PUBLIC_MERCH_API_URL` (for example `EXPO_PUBLIC_MERCH_API_URL=http://localhost:3000`). A local merch-predictor only serves the forecast without sign-in when it runs with `DEMO_MODE=true`.

```bash
git clone https://github.com/AaronMullan/native-merchinator.git
cd native-merchinator
npm install
npx expo start
```

From the Expo CLI, press `i` for the iOS simulator, `a` for an Android emulator, `w` for the web, or scan the QR code with [Expo Go](https://expo.dev/go) on a device.

Lint with `npm run lint`, and test with `npm test`. The tests in `__tests__/` cover loading, error and retry, a malformed response, cell colours and the offline cache, with `fetch` mocked.
