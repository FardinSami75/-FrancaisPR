// Web builds for GitHub Pages live under /FrancaisPR/. EXPO_BASE_URL is set only for that build,
// so the phone app (Expo Go) is unaffected.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
