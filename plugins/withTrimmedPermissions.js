const { withAndroidManifest } = require('@expo/config-plugins');

// Some libraries' own manifests request more than this app actually uses:
// expo-image-picker always asks for camera-adjacent permissions even though this
// app only ever picks from the gallery, and expo-contacts asks for write access
// even though this app only ever reads contacts to import them.
// Strip the ones we don't use so the install permission list matches what the app does.
const UNUSED_PERMISSIONS = [
  'android.permission.RECORD_AUDIO',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.WRITE_CONTACTS',
];

// Marking the node for removal (rather than deleting the array entry) makes the Android
// Gradle manifest merger drop the permission for good, even when another library's manifest
// re-declares it during the actual build. Simply deleting it here only wins if no other
// module adds it back later in the prebuild pipeline.
module.exports = function withTrimmedPermissions(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest['uses-permission'] = manifest['uses-permission'] ?? [];
    const existing = manifest['uses-permission'];

    for (const name of UNUSED_PERMISSIONS) {
      const entry = existing.find((e) => e.$?.['android:name'] === name);
      if (entry) {
        entry.$['tools:node'] = 'remove';
      } else {
        existing.push({ $: { 'android:name': name, 'tools:node': 'remove' } });
      }
    }
    return config;
  });
};
