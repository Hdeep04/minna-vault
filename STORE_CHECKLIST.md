# ストアに出すまでの手順（STORE_CHECKLIST）

このリポジトリには、App Store と Google Play に出すための一式がそろっています。残りは、アカウントの登録と、いくつかの値を入れることです。
（料金・決まりは 2026-12-04 に公式のページで確かめた内容です。変わることがあるので、出典のページで確かめてください。）

- アプリの名前：Minna Vault / Minna Vault
- アプリの ID（bundle ID・package 名）：`io.github.hdeep04.minnavault`
- プライバシーポリシー：https://hdeep04.github.io/minna-vault/privacy.html
- ストアの文面：`store.config.json`（日本語 `ja`・英語 `en-US`）
- スクリーンショット：`store/screenshots/`（「Store screenshots」のワークフローが撮ります）

## いますぐできること（Apple のアカウントなし）

- **Android の実機に入れる**：APK は自動では作りません。ツールの「APK を作る」を押すか、「Actions」タブの「Android APK」で「Run workflow」を押すと作り始めます。終わると、[Releases](https://github.com/Hdeep04/minna-vault/releases/latest) に APK が置かれます。スマホで開いてダウンロードし、「提供元不明のアプリ（このブラウザからのインストール）」を許して入れます。
  - 何もしなければ、APK は**ビルドのたびに使い捨ての鍵**で署名されます（鍵はどこにも保存されません。このリポジトリは公開なので、鍵をリポジトリやログに置くと、だれでも偽の更新を作れてしまうためです）。新しい APK を入れるときは、前のものを消してから入れます。
  - 上書きで更新したいとき（Google Play に出すときも）は、下の「Android の鍵を Secrets に入れる」をします。
- **iPhone で試す**：本物のアプリは Apple Developer Program に入るまで入れられません。それまでは Expo Go で試します（`npx expo start`）。

## App Store に出す

1. **Apple Developer Program に登録する**（年 99 ドル。地域によって現地の通貨の値段になります）
   - https://developer.apple.com/programs/enroll/ （「The Apple Developer Program is 99 USD per membership year」）
2. **Expo のアカウントを作る**（無料）
   - https://expo.dev/signup
   - ログインして [Access tokens](https://expo.dev/settings/access-tokens) でトークンを作ります。
3. **App Store Connect でアプリを作る**
   - https://appstoreconnect.apple.com/ の「アプリ」→「＋」→「新規 App」。バンドル ID は `io.github.hdeep04.minnavault`、名前は「Minna Vault」または「Minna Vault」。
   - できたアプリの「App 情報」の「Apple ID」（数字）を、`store/apple.json` の `ascAppId` に入れます（GitHub の画面でファイルを開き、鉛筆のボタンで直せます）。
   - [Membership](https://developer.apple.com/account) の「Team ID」を `appleTeamId` に、個人で登録した人は `appleTeamType` を `INDIVIDUAL`（会社なら `COMPANY_OR_ORGANIZATION`）にします。
   - 「ユーザとアクセス」→「統合」→「App Store Connect API」で**チームキー**を作り（役割は App Manager 以上）、キー ID を `ascApiKeyId`、Issuer ID を `ascApiKeyIssuerId` に入れます。.p8 ファイルは一度しかダウンロードできません。
4. **Secrets を2つ入れる**（リポジトリの Settings → Secrets and variables → Actions → New repository secret）
   - `EXPO_TOKEN`：2 で作った Expo のトークン
   - `ASC_API_KEY_P8`：3 でダウンロードした .p8 ファイルの中身（`-----BEGIN PRIVATE KEY-----` から `-----END PRIVATE KEY-----` まで全部）
5. **ワークフローを動かす → TestFlight → 審査に出す**
   - 「Actions」→「iOS build and submit (EAS)」→「Run workflow」。Secrets や値が足りないときは、何もしないで止まり、足りないものを表示します。
   - EAS がクラウドでビルドし、終わると App Store Connect に送ります（https://expo.dev の自分のプロジェクトで進み具合が見られます）。
   - 初めてのときに証明書の作成で止まった場合は、パソコンで一度だけ `npx eas-cli build --platform ios` を動かし、質問に答えて証明書を作ってください（Mac でなくても動きます）。Expo の説明: https://docs.expo.dev/build/building-on-ci/
   - App Store Connect の TestFlight で、自分の iPhone で試します。
   - ストアの文面は `npx eas-cli metadata:push` で送れます（https://docs.expo.dev/eas/metadata/ ）。スクリーンショットは `store/screenshots/ios-6.1in-1206x2622/` などを App Store Connect の画面で入れます（出すのに要るのは「iPhone with Dynamic Island (medium display)」の大きさ: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications ）。
   - 年齢制限の質問、App のプライバシー（集める情報）、価格、連絡先などを App Store Connect で答え、**最後の「審査に提出」は自分で押します**。

## Google Play に出す

- **登録料は 25 ドル**（1回だけ）: https://support.google.com/googleplay/android-developer/answer/6112435 （「There is a US$25 one-time registration fee.」）
- **個人のアカウントのテスター**：2023年11月13日より後に作った個人のアカウントは、本番に出す前に「**12人以上**のテスターが、**14日以上**続けて参加したクローズドテスト」が要ります: https://support.google.com/googleplay/android-developer/answer/14151465
- Google Play には APK ではなく AAB（Android App Bundle）を出します。いちばん簡単なのは `npx eas-cli build --platform android`（EAS が署名の鍵を作って預かります）。自分で作るなら、下の鍵を Secrets に入れたうえで `./gradlew bundleRelease` を使います。Play アプリ署名を使うと、Google が配布用の鍵を持ちます。
- ストアの掲載情報（説明・スクリーンショット `store/screenshots/android-phone-1080x1920/`・プライバシーポリシーの URL）は Play Console の画面で入れます。

### Android の鍵を Secrets に入れる（上書きで更新したいとき）

パソコンに JDK（keytool）を入れ、次を動かします。鍵のファイルとパスワードは**自分のパソコンに大切に保管し、リポジトリには入れません**（失くすと、同じアプリとして更新できなくなります）。

```bash
keytool -genkeypair -storetype PKCS12 -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000
base64 -i upload.keystore | tr -d '\n'     # 出てきた文字列を ANDROID_KEYSTORE_BASE64 に
```

Secrets に `ANDROID_KEYSTORE_BASE64`・`ANDROID_KEYSTORE_PASSWORD`・`ANDROID_KEY_ALIAS`（上の例では upload）・`ANDROID_KEY_PASSWORD`（PKCS12 では keystore と同じ）を入れると、次の「Android APK」からその鍵で署名します。

## 審査で気をつけること

- **小さすぎるアプリは断られることがあります**。App Store Review Guidelines の 4.2（Minimum Functionality）は、アプリには役に立つ機能や楽しめる中身が十分にあることを求めています: https://developer.apple.com/app-store/review/guidelines/#minimum-functionality 。ボタン1つだけ、ウェブページを包んだだけ、のようなアプリは「機能が少ない」と言われることがあります。
- プライバシーポリシー（`docs/privacy.html`）は AI の下書きです。アプリが実際に集める情報と合っているか、必ず読んで直してください。
- サポートの URL は、このリポジトリの Issues にしています（`store.config.json` の `supportUrl`）。Apple は連絡先につながるページを求めているので、必要なら自分の連絡先のページに変えてください。
- 説明・キーワードも AI の下書きです。ほかのアプリや会社の名前をキーワードに入れないでください。
