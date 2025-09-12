#!/usr/bin/env node

/**
 * Web Call Feature Test Script
 * 
 * This script tests the Web Call functionality by simulating API calls
 * and verifying that all components are properly configured.
 */

const axios = require('axios');
require('dotenv').config();

const API_BASE = process.env.API_URL || 'http://localhost:5001';

async function testWebCallFeature() {
  console.log('🧪 Testing Web Call Feature...\n');

  // Test 1: Check environment variables
  console.log('1. Checking Environment Variables...');
  const requiredEnvVars = [
    'OPENROUTER_API_KEY',
    'ELEVENLABS_API_KEY', 
    'OPENAI_API_KEY'
  ];

  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing environment variables:', missingVars.join(', '));
    console.log('   Please check your .env file and add the required API keys.');
    return false;
  }
  console.log('✅ All required environment variables are set\n');

  // Test 2: Test OpenRouter API
  console.log('2. Testing OpenRouter API...');
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'anthropic/claude-3.5-sonnet',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Say hello in one word.' }
      ],
      max_tokens: 10
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://bolna.ai',
        'X-Title': 'Bolna Voice AI Test'
      }
    });
    
    console.log('✅ OpenRouter API working:', response.data.choices[0].message.content.trim());
  } catch (error) {
    console.log('❌ OpenRouter API error:', error.response?.data?.error || error.message);
    return false;
  }

  // Test 3: Test ElevenLabs API
  console.log('\n3. Testing ElevenLabs API...');
  try {
    const response = await axios.post(
      'https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM',
      {
        text: 'Hello, this is a test.',
        model_id: 'eleven_turbo_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      },
      {
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY
        },
        responseType: 'arraybuffer'
      }
    );
    
    const audioSize = Buffer.from(response.data).length;
    console.log(`✅ ElevenLabs API working: Generated ${audioSize} bytes of audio`);
  } catch (error) {
    console.log('❌ ElevenLabs API error:', error.response?.data || error.message);
    return false;
  }

  // Test 4: Test Backend Server
  console.log('\n4. Testing Backend Server...');
  try {
    // Test health endpoint
    const healthResponse = await axios.get(`${API_BASE}/api/health`);
    console.log('✅ Backend server health:', healthResponse.data.status);
    
    // Test templates endpoint
    const templatesResponse = await axios.get(`${API_BASE}/api/agent/templates`);
    console.log('✅ Templates available:', Object.keys(templatesResponse.data.templates).length);
    
    // Test agents list
    const agentsResponse = await axios.get(`${API_BASE}/api/agent/list`);
    console.log('✅ Sample agents loaded:', agentsResponse.data.agents.length);
  } catch (error) {
    console.log('❌ Backend server error:', error.message);
    console.log('   Make sure the backend server is running on port 5001');
    return false;
  }

  // Test 5: Create Test Agent
  console.log('\n5. Creating Test Agent...');
  try {
    const agentData = {
      name: 'Web Call Test Agent',
      type: 'conversational',
      prompt: 'You are a test agent for web call functionality. Keep responses brief.',
      llmModel: 'anthropic/claude-3.5-sonnet',
      elevenlabsVoice: '21m00Tcm4TlvDq8ikWAM',
      providers: {
        llm: 'openrouter',
        tts: 'elevenlabs',
        asr: 'whisper'
      }
    };

    const response = await axios.post(`${API_BASE}/api/agent/create`, agentData);
    const agentId = response.data.agent.id;
    console.log('✅ Test agent created:', agentId);

    // Clean up - delete test agent
    await axios.delete(`${API_BASE}/api/agent/${agentId}`);
    console.log('✅ Test agent cleaned up');
  } catch (error) {
    console.log('❌ Agent creation error:', error.response?.data?.error || error.message);
    return false;
  }

  console.log('\n🎉 All Web Call tests passed!');
  console.log('\n📋 Next Steps:');
  console.log('1. Start the backend server: cd backend && npm run dev');
  console.log('2. Start the frontend: cd frontend && npm start');
  console.log('3. Navigate to http://localhost:3000/agents');
  console.log('4. Create an agent and click "Web Call" to test');
  
  return true;
}

// Run tests
testWebCallFeature().catch(error => {
  console.error('Test failed:', error.message);
  process.exit(1);
});