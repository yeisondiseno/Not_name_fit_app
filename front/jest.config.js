/** @type {import("jest").Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/__tests__/**/*.test.ts"],
  moduleFileExtensions: ["ts", "tsx", "js"],
  moduleNameMapper: {
    "^@react-navigation/native$": "<rootDir>/src/test/reactNavigationMock.ts",
    "^@react-navigation/bottom-tabs$": "<rootDir>/src/test/reactNavigationMock.ts",
    "^@react-navigation/native-stack$": "<rootDir>/src/test/reactNavigationMock.ts",
    "^@/app/(.*)$": "<rootDir>/app/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  clearMocks: true,
};
