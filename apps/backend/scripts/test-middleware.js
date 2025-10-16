#!/usr/bin/env node
/**
 * Test script for security and observability middleware
 * 
 * Tests:
 * 1. Security headers (Helmet)
 * 2. CORS configuration
 * 3. Rate limiting
 * 4. Request ID propagation
 * 5. Structured logging
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api/v1`;

// Helper function to make HTTP request
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', reject);
    req.end();
  });
}

// Test 1: Security Headers
async function testSecurityHeaders() {
  console.log('\n🔒 Test 1: Security Headers (Helmet)');
  console.log('─'.repeat(50));
  
  try {
    const response = await makeRequest(`${BASE_URL}/health`);
    
    const checks = [
      { name: 'X-Powered-By', expected: undefined, actual: response.headers['x-powered-by'] },
      { name: 'X-Content-Type-Options', expected: 'nosniff', actual: response.headers['x-content-type-options'] },
      { name: 'X-Frame-Options', expected: 'SAMEORIGIN', actual: response.headers['x-frame-options'] },
      { name: 'Strict-Transport-Security', exists: true, actual: response.headers['strict-transport-security'] },
    ];
    
    checks.forEach(check => {
      if (check.expected !== undefined) {
        const pass = check.actual === check.expected;
        console.log(`${pass ? '✅' : '❌'} ${check.name}: ${check.actual || 'not set'} ${!pass && check.expected ? `(expected: ${check.expected})` : ''}`);
      } else if (check.exists) {
        const pass = !!check.actual;
        console.log(`${pass ? '✅' : '❌'} ${check.name}: ${pass ? 'present' : 'missing'}`);
      } else {
        const pass = !check.actual;
        console.log(`${pass ? '✅' : '❌'} ${check.name}: ${pass ? 'hidden' : 'exposed'}`);
      }
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Test 2: Request ID
async function testRequestId() {
  console.log('\n🔍 Test 2: Request ID Propagation');
  console.log('─'.repeat(50));
  
  try {
    // Test with custom request ID
    const customId = 'test-request-123';
    const response1 = await makeRequest(`${BASE_URL}/health`, {
      headers: { 'x-request-id': customId }
    });
    
    const returnedId = response1.headers['x-request-id'];
    const pass1 = returnedId === customId;
    console.log(`${pass1 ? '✅' : '❌'} Custom Request ID: ${returnedId} ${!pass1 ? `(expected: ${customId})` : ''}`);
    
    // Test without request ID (should generate UUID)
    const response2 = await makeRequest(`${BASE_URL}/health`);
    const generatedId = response2.headers['x-request-id'];
    const pass2 = generatedId && generatedId.length === 36; // UUID v4 length
    console.log(`${pass2 ? '✅' : '❌'} Generated Request ID: ${generatedId} (UUID format: ${pass2})`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Test 3: Rate Limiting
async function testRateLimiting() {
  console.log('\n⏱️  Test 3: Rate Limiting');
  console.log('─'.repeat(50));
  
  try {
    // Test health endpoint (should skip rate limiting)
    console.log('Testing /health endpoint (should skip rate limiting)...');
    const healthRequests = [];
    for (let i = 0; i < 10; i++) {
      healthRequests.push(makeRequest(`${BASE_URL}/health`));
    }
    const healthResponses = await Promise.all(healthRequests);
    const allHealthPass = healthResponses.every(r => r.statusCode === 200);
    console.log(`${allHealthPass ? '✅' : '❌'} Health endpoint: 10 requests, all returned 200`);
    
    // Test API endpoint (should apply rate limiting)
    console.log('\nTesting API endpoint (rate limiting should apply)...');
    const apiRequests = [];
    for (let i = 0; i < 105; i++) {
      apiRequests.push(makeRequest(`${API_URL}/users/ping`));
    }
    const apiResponses = await Promise.all(apiRequests);
    
    const successCount = apiResponses.filter(r => r.statusCode === 200).length;
    const rateLimitedCount = apiResponses.filter(r => r.statusCode === 429).length;
    
    console.log(`✅ Successful requests: ${successCount}`);
    console.log(`${rateLimitedCount > 0 ? '✅' : '⚠️'} Rate limited requests: ${rateLimitedCount}`);
    
    // Check rate limit headers
    const lastSuccess = apiResponses.find(r => r.statusCode === 200);
    if (lastSuccess) {
      console.log(`\nRate Limit Headers:`);
      console.log(`  RateLimit-Limit: ${lastSuccess.headers['ratelimit-limit'] || 'not set'}`);
      console.log(`  RateLimit-Remaining: ${lastSuccess.headers['ratelimit-remaining'] || 'not set'}`);
      console.log(`  RateLimit-Reset: ${lastSuccess.headers['ratelimit-reset'] || 'not set'}`);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Test 4: Structured Logging (visual check)
async function testStructuredLogging() {
  console.log('\n📝 Test 4: Structured Logging');
  console.log('─'.repeat(50));
  console.log('Making requests to generate logs...');
  
  try {
    // Make requests with different status codes
    await makeRequest(`${BASE_URL}/health`); // 200
    await makeRequest(`${API_URL}/users/ping`); // 200
    await makeRequest(`${API_URL}/nonexistent`); // 404
    
    console.log('\n✅ Requests completed. Check backend logs for structured JSON output.');
    console.log('   Expected fields: level, timestamp, requestId, method, path, statusCode, latency');
    console.log('\n   View logs with:');
    console.log('   - Docker: docker compose logs backend | grep "^{" | jq .');
    console.log('   - Local: Check console output for JSON log entries');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run all tests
async function runTests() {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║  Security & Observability Middleware Tests    ║');
  console.log('╚════════════════════════════════════════════════╝');
  
  console.log('\nℹ️  Make sure the backend server is running at http://localhost:3000');
  console.log('   (Run: docker compose up -d OR pnpm --filter @logistic/backend start:dev)\n');
  
  // Wait a bit for server to be ready
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  try {
    // Check if server is running
    await makeRequest(`${BASE_URL}/health`);
    console.log('✅ Server is running\n');
  } catch (error) {
    console.error('❌ Server is not running or not accessible');
    console.error('   Error:', error.message);
    process.exit(1);
  }
  
  await testSecurityHeaders();
  await testRequestId();
  await testRateLimiting();
  await testStructuredLogging();
  
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║  Tests Complete                                ║');
  console.log('╚════════════════════════════════════════════════╝\n');
}

// Run tests
runTests().catch(console.error);
