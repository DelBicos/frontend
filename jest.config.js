// Fuso fixo nos testes: o mesmo do CI (GitHub Actions roda em UTC). Assim um
// teste que depende do fuso da maquina falha aqui tambem, nao so no CI.
process.env.TZ = 'UTC';

module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Cobertura sobre todo o src, nao so sobre os arquivos importados pelos testes.
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.test.{ts,tsx}',
    '!src/assets/**',
  ],
  coverageReporters: ['text-summary', 'lcov'],
  // Minimo exigido (RNF-06). O CI roda test:coverage, entao uma queda barra a PR.
  coverageThreshold: {
    global: { lines: 85, statements: 85, branches: 85, functions: 85 },
  },
  // Worktrees criados dentro do repositorio tem os proprios testes e o proprio
  // node_modules. Sem isso, rodar o jest na copia principal executa todos eles.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/.claude/'],
  modulePathIgnorePatterns: ['<rootDir>/.claude/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
  moduleNameMapper: {
    '^@api/(.*)$': '<rootDir>/src/api/$1',
    '^@config/(.*)$': '<rootDir>/src/config/$1',
    '^@hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@stores/(.*)$': '<rootDir>/src/stores/$1',
    '^@theme/(.*)$': '<rootDir>/src/theme/$1',
    '^@lib/(.*)$': '<rootDir>/src/lib/$1',
    '^@screens/(.*)$': '<rootDir>/src/screens/$1',
    '^@assets/(.*)$': '<rootDir>/src/assets/$1',
  },
};
