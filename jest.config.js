// jest.config.js
module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  globalSetup: undefined,
  setupFilesAfterFramework: [],
  testTimeout: 30000, // MongoMemoryServer can be slow on first boot
  verbose: true,
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/swagger/**",
    "!src/server.js",
  ],
};
