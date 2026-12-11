// Signs the Android release build with the key given in environment variables (see .github/workflows/android-apk.yml).
// Without APP_KEYSTORE_FILE, the release build is not signed (the template would otherwise use the public debug key).
const { withAppBuildGradle } = require('@expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (System.getenv('APP_KEYSTORE_FILE')) {
                storeFile file(System.getenv('APP_KEYSTORE_FILE'))
                storePassword System.getenv('APP_KEYSTORE_PASSWORD')
                keyAlias System.getenv('APP_KEY_ALIAS')
                keyPassword System.getenv('APP_KEY_PASSWORD')
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes("System.getenv('APP_KEYSTORE_FILE')")) return cfg;
    // 1. a "release" signing config next to "debug"
    src = src.replace(/(signingConfigs\s*\{[\s\S]*?debug\s*\{[\s\S]*?\n\s*\})/, (m) => m + RELEASE_CONFIG);
    // 2. the release build type uses it (only when the key is given)
    src = src.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/, "$1signingConfig System.getenv('APP_KEYSTORE_FILE') ? signingConfigs.release : null");
    if (!src.includes("signingConfigs.release")) throw new Error('withReleaseSigning: android/app/build.gradle has an unexpected shape');
    cfg.modResults.contents = src;
    return cfg;
  });
};
