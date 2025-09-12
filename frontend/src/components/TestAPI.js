import React, { useState } from 'react';
import axios from 'axios';

const TestAPI = () => {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [ttsText, setTtsText] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  const testAI = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5001/api'}/test-ai`, {
        message
      });
      setResponse(`Model: ${res.data.model}\nResponse: ${res.data.response}`);
    } catch (error) {
      setResponse(`Error: ${error.response?.data?.error || error.message}`);
    }
    setLoading(false);
  };

  const testTTS = async () => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5001/api'}/test-tts`, {
        text: ttsText
      }, { responseType: 'blob' });
      
      const url = URL.createObjectURL(res.data);
      setAudioUrl(url);
    } catch (error) {
      alert(`TTS Error: ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold">API Test Dashboard</h2>
      
      {/* AI Test */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Test AI Models</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter your message..."
            className="w-full p-2 border rounded"
          />
          <button
            onClick={testAI}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Testing...' : 'Test AI'}
          </button>
          {response && (
            <div className="bg-gray-100 p-3 rounded">
              <pre className="whitespace-pre-wrap text-sm">{response}</pre>
            </div>
          )}
        </div>
      </div>

      {/* TTS Test */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Test Text-to-Speech</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            placeholder="Enter text to convert to speech..."
            className="w-full p-2 border rounded"
          />
          <button
            onClick={testTTS}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Generate Speech
          </button>
          {audioUrl && (
            <audio controls className="w-full">
              <source src={audioUrl} type="audio/mpeg" />
            </audio>
          )}
        </div>
      </div>

      {/* Quick Tests */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-3">Quick Tests</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <button
            onClick={() => { setMessage('What is 2+2?'); testAI(); }}
            className="bg-purple-500 text-white px-3 py-2 rounded text-sm hover:bg-purple-600"
          >
            Fast Query (Mistral)
          </button>
          <button
            onClick={() => { setMessage('Explain quantum computing in detail'); testAI(); }}
            className="bg-orange-500 text-white px-3 py-2 rounded text-sm hover:bg-orange-600"
          >
            Reasoning (Claude)
          </button>
          <button
            onClick={() => { setMessage('Describe this image to me'); testAI(); }}
            className="bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600"
          >
            Multimodal (GPT-4o)
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestAPI;