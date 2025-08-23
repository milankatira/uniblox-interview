export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/tests'],
  moduleFileExtensions: ['ts','js'],
  transform: { '^.+\\.(ts|tsx)$': 'ts-jest' }
};
