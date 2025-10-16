#!/usr/bin/env node
/**
 * Configuration Validation Test Script
 * 
 * This script demonstrates the fail-fast behavior of the configuration validation
 * by showing examples of valid and invalid configurations.
 */

console.log('🧪 Configuration Validation Test\n');
console.log('='.repeat(80));
console.log('This script demonstrates the configuration validation behavior.');
console.log('The actual validation runs at application startup via config.schema.ts');
console.log('='.repeat(80));

console.log('\n📋 Test Scenarios:\n');

const scenarios = [
  {
    name: '✅ Valid Development Config',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'PASS',
    reason: 'All required fields present with valid values'
  },
  {
    name: '❌ Missing JWT_SECRET',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      // JWT_SECRET missing
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'JWT_SECRET is required but not provided',
    error: 'JWT_SECRET: Required'
  },
  {
    name: '❌ JWT_SECRET Too Short',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'too-short',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'JWT_SECRET must be at least 32 characters',
    error: 'JWT_SECRET: String must contain at least 32 character(s)'
  },
  {
    name: '❌ Invalid PORT',
    env: {
      NODE_ENV: 'development',
      PORT: '99999',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'PORT must be between 1 and 65535',
    error: 'PORT: Must be <= 65535'
  },
  {
    name: '❌ Invalid REDIS_URL',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'http://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'REDIS_URL must start with redis:// or rediss://',
    error: 'REDIS_URL: Redis URL must start with redis:// or rediss://'
  },
  {
    name: '❌ Production with Weak Secrets',
    env: {
      NODE_ENV: 'production',
      PORT: '3000',
      JWT_SECRET: 'change-me',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
      S3_ACCESS_KEY: 'minioadmin',
      S3_SECRET_KEY: 'minioadmin',
    },
    expected: 'FAIL',
    reason: 'Production requires strong, non-default secrets',
    error: 'Production environment requires secure values for: JWT_SECRET, DATABASE_PASSWORD, S3_ACCESS_KEY, S3_SECRET_KEY'
  },
  {
    name: '❌ S3 Endpoint without Credentials',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
      S3_ENDPOINT: 'http://minio:9000',
      // S3_ACCESS_KEY and S3_SECRET_KEY missing
    },
    expected: 'FAIL',
    reason: 'Custom S3 endpoint requires access credentials',
    error: 'S3_ACCESS_KEY and S3_SECRET_KEY are required when using custom S3_ENDPOINT'
  },
  {
    name: '❌ Invalid JWT Expiration Format',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      JWT_EXPIRES_IN: '7days',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'JWT_EXPIRES_IN must be in format: 1d, 7d, 24h, 60m',
    error: 'JWT_EXPIRES_IN: JWT expiration must be in format: 1d, 7d, 24h, 60m, etc.'
  },
  {
    name: '❌ BCRYPT_ROUNDS Out of Range',
    env: {
      NODE_ENV: 'development',
      PORT: '3000',
      JWT_SECRET: 'test-secret-key-with-minimum-32-characters',
      BCRYPT_ROUNDS: '20',
      DATABASE_PASSWORD: 'postgres',
      REDIS_URL: 'redis://localhost:6379',
    },
    expected: 'FAIL',
    reason: 'BCRYPT_ROUNDS must be between 8 and 15',
    error: 'BCRYPT_ROUNDS: Must be <= 15'
  },
  {
    name: '✅ Valid Production Config',
    env: {
      NODE_ENV: 'production',
      PORT: '3000',
      JWT_SECRET: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
      JWT_EXPIRES_IN: '7d',
      DATABASE_PASSWORD: 'StrongPassword123!@#',
      REDIS_URL: 'redis://localhost:6379',
      S3_ACCESS_KEY: 'AKIAIOSFODNN7EXAMPLE',
      S3_SECRET_KEY: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
    },
    expected: 'PASS',
    reason: 'All required fields with strong production values'
  },
];

scenarios.forEach((scenario, index) => {
  console.log(`${index + 1}. ${scenario.name}`);
  console.log(`   Expected: ${scenario.expected}`);
  console.log(`   Reason: ${scenario.reason}`);
  if (scenario.error) {
    console.log(`   Error: "${scenario.error}"`);
  }
  console.log('');
});

console.log('='.repeat(80));
console.log('\n� How to Test:\n');
console.log('1. Modify your .env file with invalid values (backup first!)');
console.log('2. Run: pnpm --filter @logistic/backend start');
console.log('3. Observe the validation error message');
console.log('4. Fix the .env file and try again');

console.log('\n💡 Example Test:\n');
console.log('# Backup your .env');
console.log('cp .env .env.backup');
console.log('');
console.log('# Test missing JWT_SECRET');
console.log('# Remove JWT_SECRET line from .env');
console.log('pnpm --filter @logistic/backend start');
console.log('');
console.log('# You should see:');
console.log('# ❌ Configuration validation failed!');
console.log('# The following environment variables have issues:');
console.log('#   - JWT_SECRET: Required');
console.log('');
console.log('# Restore backup');
console.log('cp .env.backup .env');

console.log('\n='.repeat(80));
console.log('✅ Configuration validation test scenarios documented');
console.log('📚 See docs/configuration.md for full documentation');
console.log('🔐 See docs/secrets.md for secrets management strategy');
console.log('='.repeat(80));

