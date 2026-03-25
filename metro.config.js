// Metro config to make sure webpack/metro can bundle wasm assets (needed by expo-sqlite on web).
// Without this, you can get errors resolving `wa-sqlite.wasm` inside `expo-sqlite`.

const { getDefaultConfig } = require('@expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver ?? {};
config.resolver.assetExts = config.resolver.assetExts ?? [];

if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

module.exports = config;

