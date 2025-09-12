import React, { useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Volume2 } from 'lucide-react';
import { useWebCall } from '../hooks/useWebCall';

const WebCall = ({ agent, onClose }) => {
  const [isMuted, setIsMuted] = useState(false);
  const { 
    isConnected, 
    isCallActive, 
    callStatus, 
    transcript, 
    error, 
    startCall, 
    endCall 
  } = useWebCall();

  const handleStartCall = () => {
    startCall(agent.id);
  };

  const handleEndCall = () => {
    endCall();
    if (onClose) onClose();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // TODO: Implement actual muting logic
  };

  const getStatusColor = () => {
    switch (callStatus) {
      case 'connecting': return 'text-yellow-600';
      case 'active': return 'text-green-600';
      case 'ended': return 'text-gray-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = () => {
    switch (callStatus) {
      case 'connecting': return 'Connecting...';
      case 'active': return 'Call Active';
      case 'ended': return 'Call Ended';
      case 'error': return 'Call Error';
      default: return 'Ready to Call';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-3 flex items-center justify-center">
            <span className="text-white font-bold text-xl">
              {(agent?.name || 'AI').charAt(0).toUpperCase()}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {agent?.name || 'Voice Agent'}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {agent?.llmModel?.split('/')[1] || 'AI Model'} • {agent?.elevenlabsVoice ? 'ElevenLabs Voice' : 'OpenAI Voice'}
          </p>
          <div className={`text-sm font-medium mt-2 ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>

        {/* Connection Status */}
        <div className="flex items-center justify-center mb-4">
          <div className={`w-3 h-3 rounded-full mr-2 ${
            isConnected ? 'bg-green-500' : 'bg-red-500'
          }`}></div>
          <span className="text-sm text-gray-600">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Call Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          {!isCallActive ? (
            <button
              onClick={handleStartCall}
              disabled={!isConnected || callStatus === 'connecting'}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white p-4 rounded-full transition-colors"
            >
              <Phone className="w-6 h-6" />
            </button>
          ) : (
            <>
              <button
                onClick={toggleMute}
                className={`p-4 rounded-full transition-colors ${
                  isMuted 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>
              
              <button
                onClick={handleEndCall}
                className="bg-red-600 hover:bg-red-700 text-white p-4 rounded-full transition-colors"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </>
          )}
        </div>

        {/* Transcript */}
        {transcript.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Conversation</h4>
            <div className="bg-gray-50 rounded-md p-3 max-h-40 overflow-y-auto">
              {transcript.map((entry, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <div className={`text-xs font-medium ${
                    entry.speaker === 'user' ? 'text-blue-600' : 'text-green-600'
                  }`}>
                    {entry.speaker === 'user' ? 'You' : 'Agent'}
                  </div>
                  <div className="text-sm text-gray-700">{entry.text}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Agent Info */}
        {!isCallActive && callStatus === 'idle' && (
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-md p-3 mb-4">
            <div className="text-xs text-gray-600 mb-2">
              <div className="flex justify-between">
                <span>Model:</span>
                <span className="font-medium">{agent?.llmModel?.split('/')[1] || 'Default'}</span>
              </div>
              <div className="flex justify-between">
                <span>Voice:</span>
                <span className="font-medium">{agent?.elevenlabsVoice ? 'ElevenLabs' : 'OpenAI'}</span>
              </div>
            </div>
            <p className="text-sm text-blue-700">
              Click the phone button to start a voice call. Make sure your microphone is enabled.
            </p>
          </div>
        )}

        {/* Close Button */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default WebCall;