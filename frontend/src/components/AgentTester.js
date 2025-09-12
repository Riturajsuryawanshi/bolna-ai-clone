import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AgentTester = () => {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState('');
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const res = await axios.get(`${API_URL}/agent/list`);
      setAgents(res.data.agents || []);
    } catch (error) {
      console.error('Error loading agents:', error);
    }
  };

  const testAgent = async () => {
    if (!selectedAgent || !message) return;
    
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/agent/${selectedAgent}/test`, {
        message
      });
      setResponse(`Model: ${res.data.model}\nResponse: ${res.data.aiResponse}`);
    } catch (error) {
      setResponse(`Error: ${error.response?.data?.error || error.message}`);
    }
    setLoading(false);
  };

  const makeCall = async () => {
    if (!selectedAgent || !phoneNumber) return;
    
    try {
      const res = await axios.post(`${API_URL}/call/start`, {
        agentId: selectedAgent,
        phoneNumber,
        metadata: { source: 'agent-tester' }
      });
      alert(`Call initiated! Call ID: ${res.data.call.id}`);
    } catch (error) {
      alert(`Call failed: ${error.response?.data?.error || error.message}`);
    }
  };

  const createTestAgent = async () => {
    try {
      const testAgent = {
        name: 'Test Assistant',
        prompt: 'You are a helpful AI assistant for testing purposes.',
        type: 'support',
        llm_model: 'mistralai/mistral-7b-instruct',
        tts_provider: 'elevenlabs',
        voice_id: 'pNInz6obpgDQGcFmaJgB'
      };
      
      const res = await axios.post(`${API_URL}/agent/create`, testAgent);
      alert('Test agent created successfully!');
      loadAgents();
    } catch (error) {
      alert(`Error creating agent: ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold">Agent Testing Dashboard</h2>
      
      {/* Create Test Agent */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Quick Setup</h3>
        <button
          onClick={createTestAgent}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Create Test Agent
        </button>
      </div>

      {/* Agent Selection */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Select Agent ({agents.length} available)</h3>
        <select
          value={selectedAgent}
          onChange={(e) => setSelectedAgent(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="">Choose an agent...</option>
          {agents.map(agent => (
            <option key={agent.id} value={agent.id}>
              {agent.config?.name || `Agent ${agent.id.slice(0, 8)}`}
            </option>
          ))}
        </select>
      </div>

      {/* Text Testing */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Test Agent Response</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message..."
            className="w-full p-2 border rounded"
          />
          <button
            onClick={testAgent}
            disabled={loading || !selectedAgent}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Testing...' : 'Test Agent'}
          </button>
          {response && (
            <div className="bg-gray-100 p-3 rounded">
              <pre className="whitespace-pre-wrap text-sm">{response}</pre>
            </div>
          )}
        </div>
      </div>

      {/* Call Testing */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Test Phone Call</h3>
        <div className="space-y-3">
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Enter phone number (e.g., +1234567890)"
            className="w-full p-2 border rounded"
          />
          <button
            onClick={makeCall}
            disabled={!selectedAgent || !phoneNumber}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:bg-gray-400"
          >
            Make Test Call
          </button>
        </div>
      </div>

      {/* Quick Tests */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Quick Tests</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <button
            onClick={() => { setMessage('What is 2+2?'); testAgent(); }}
            disabled={!selectedAgent}
            className="bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600 disabled:bg-gray-400"
          >
            Fast Query
          </button>
          <button
            onClick={() => { setMessage('Explain quantum computing'); testAgent(); }}
            disabled={!selectedAgent}
            className="bg-orange-500 text-white px-3 py-2 rounded text-sm hover:bg-orange-600 disabled:bg-gray-400"
          >
            Reasoning Query
          </button>
          <button
            onClick={() => { setMessage('Describe an image to me'); testAgent(); }}
            disabled={!selectedAgent}
            className="bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600 disabled:bg-gray-400"
          >
            Multimodal Query
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentTester;