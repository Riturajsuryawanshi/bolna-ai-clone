#!/usr/bin/env node

/**
 * Simple Backend API Test
 * Tests basic API endpoints without external dependencies
 */

const axios = require('axios');

const API_BASE = 'http://localhost:5001';

async function testBackendAPIs() {
  console.log('🧪 Testing Backend APIs...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Endpoint...');
    const health = await axios.get(`${API_BASE}/api/health`);
    console.log('✅ Health:', health.data.status);

    // Test 2: Agent Templates
    console.log('\n2. Testing Agent Templates...');
    const templates = await axios.get(`${API_BASE}/api/agent/templates`);
    console.log('✅ Templates:', Object.keys(templates.data.templates));

    // Test 3: Agent List
    console.log('\n3. Testing Agent List...');
    const agents = await axios.get(`${API_BASE}/api/agent/list`);
    console.log('✅ Agents:', agents.data.agents.length, 'found');
    agents.data.agents.forEach(agent => {
      console.log(`   - ${agent.config.name} (${agent.config.type})`);
    });

    // Test 4: Create Agent
    console.log('\n4. Testing Agent Creation...');
    const newAgent = {
      name: 'Test Agent',
      type: 'conversational',
      prompt: 'You are a test agent.',
      llmModel: 'anthropic/claude-3.5-sonnet',
      elevenlabsVoice: '21m00Tcm4TlvDq8ikWAM'
    };
    
    const createResponse = await axios.post(`${API_BASE}/api/agent/create`, newAgent);
    console.log('✅ Agent created:', createResponse.data.agent.id);

    // Test 5: Get Agent
    const agentId = createResponse.data.agent.id;
    const getResponse = await axios.get(`${API_BASE}/api/agent/${agentId}`);
    console.log('✅ Agent retrieved:', getResponse.data.agent.config.name);

    // Test 6: Chat API (mock)
    console.log('\n5. Testing Chat API...');
    const chatResponse = await axios.post(`${API_BASE}/api/chat`, {
      message: 'Hello, how are you?'
    });
    console.log('✅ Chat response:', chatResponse.data.response.substring(0, 50) + '...');

    console.log('\n🎉 All backend tests passed!');
    console.log('\n📋 Backend is ready for Web Call testing');
    
    return true;
  } catch (error) {
    console.log('❌ Test failed:', error.response?.data || error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure backend server is running: cd backend && npm run dev');
    console.log('2. Check if port 5001 is available');
    console.log('3. Verify .env file exists in backend directory');
    return false;
  }
}

// Run tests
testBackendAPIs().catch(error => {
  console.error('Test failed:', error.message);
  process.exit(1);
});