module.exports = {
  preset: 'react-native',
  testEnvironment: './detox/environment',
  testRunner: 'jest-circus/runner',
  testTimeout: 120000,
  maxWorkers: 1,
  setupFilesAfterEnv: ['./detox/setup.js'],
  testMatch: ['**/*.e2e.js'],
  reporters: ['detox/runners/jest/streamlineReporter'],
  verbose: true,
};