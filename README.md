<p align="center"><img src="assets/icon.png" alt="Minna Vault icon" width="128" height="128"></p>

<h1 align="center">Minna Vault</h1>

<p align="center">Resident-voted repair fund</p>

Minna Vault shows how a building's repair fund can work when the board cannot spend it alone. Money leaves the shared vault only after residents vote yes, and then it is paid to the contractor automatically.

The cast is one board member, Residents A, B and C, and a contractor called Hidamari Repair Service. Everyone is fictional and no real money is moved. Use the switcher at the top to choose who you are acting as.

What you can do
- Residents pay ¥10,000 at a time into the fund. The vault starts empty at ¥0.
- The board proposes a payment with a title, an amount and a payee, or picks a common repair as a starting point. The board cannot vote and has no button for sending money.
- Several proposals can be open at once. Money for proposals under vote is put on hold, and a proposal larger than the free amount is blocked with a "Not enough money" message.
- Each resident gets one vote. Two yes votes pay the contractor automatically. Two no votes reject the proposal and release the hold.
- The vault always shows three numbers: balance, on hold, and free to propose.
- A vote bar shows the count, and a "Payment done" celebration appears when a proposal passes.
- The vendor view shows the total received and the number of jobs.

A history you can check
- Deposits, proposals, votes and payments are listed newest first.
- Each record has a number starting at #0001 and a code linked to the record before it.
- Tap "Check records" to confirm that every record is still linked. If they are, the app shows "Not changed".
- "Start over" empties the vault, proposals and history after you confirm.

The app is available in Japanese and English. It is a good fit for anyone who wants to explain or explore how resident voting and transparent bookkeeping can protect a shared fund.

## Links

- Website: https://hdeep04.github.io/minna-vault/
- Privacy policy: https://hdeep04.github.io/minna-vault/privacy.html
- Android APK (built by GitHub Actions): https://github.com/Hdeep04/minna-vault/releases/latest
- Store checklist (in Japanese): [STORE_CHECKLIST.md](STORE_CHECKLIST.md)

## Run it

```bash
npm install
npx expo start          # scan the QR code with Expo Go (iPhone / Android)
npx expo start --web    # or open it in a browser
```

Built with [Expo](https://expo.dev) SDK 58 (React Native). App ID: `io.github.hdeep04.minnavault`.

## What is in this repository

| Path | What it is |
| --- | --- |
| `App.js` | The app |
| `app.json`, `locales/` | Name (English / Japanese), app ID, icon, splash |
| `assets/` | Icon (1024×1024), Android adaptive icon, splash image, favicon |
| `store.config.json` | App Store text for [EAS Metadata](https://docs.expo.dev/eas/metadata/) (English / Japanese) |
| `store/screenshots/` | Store screenshots, taken by the *Store screenshots* workflow |
| `docs/` | Website and privacy policy (GitHub Pages) |
| `.github/workflows/android-apk.yml` | Builds an APK (`expo prebuild` → `gradlew assembleRelease`) and publishes it on Releases. Runs only when asked (a `build-apk-*` tag, or "Run workflow") |
| `.github/workflows/ios-eas.yml` | EAS Build + Submit to App Store Connect. Does nothing until the secrets are set |
| `eas.json`, `store/apple.json` | EAS and App Store Connect settings |

Made by [@Hdeep04](https://github.com/Hdeep04) with AI Chat Studio.
