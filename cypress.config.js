export default {
  viewportWidth: 1366,
  viewportHeight: 768,
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/integration/**/*.{spec,cy}.js',
    supportFile: 'cypress/support/index.js',
  },
}
