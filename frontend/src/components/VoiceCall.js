import React, { useState, useRef, useEffect } from 'react';
import io from 'socket.io-client';

const VoiceCall = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [socket, setSocket] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001');
    setSocket(newSocket);

    newSocket.on('call-started', (data) => {
      console.log('Call started:', data.callId);
      setIsCallActive(true);
    });

    newSocket.on('transcript', (text) => {
      setTranscript(prev => prev + ' ' + text);
    });

    newSocket.on('audio-response', (audioData) => {
      playAudio(audioData);
    });

    return () => newSocket.close();
  }, []);

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = reader.result.split(',')[1];
          socket?.emit('audio-data', { 
            callId: 'web-call', 
            audioData: base64Audio 
          });
        };
        reader.readAsDataURL(audioBlob);
        audioChunksRef.current = [];
      };

      socket?.emit('start-call', { userId: 'web-user' });
      setIsCallActive(true);
    } catch (error) {
      console.error('Error starting call:', error);
    }
  };

  const startRecording = () => {
    if (mediaRecorderRef.current && !isRecording) {
      audioChunksRef.current = [];
      mediaRecorderRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const playAudio = (base64Audio) => {
    const audio = new Audio(`data:audio/mpeg;base64,${base64Audio}`);
    audio.play().catch(console.error);
  };

  const endCall = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsCallActive(false);
    setTranscript('');
    socket?.disconnect();
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-center">AI Voice Assistant</h2>
      
      {!isCallActive ? (
        <button
          onClick={startCall}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg"
        >
          Start Call
        </button>
      ) : (
        <div className="space-y-4">
          <div className="flex space-x-4">
            <button
              onClick={startRecording}
              disabled={isRecording}
              className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
            >
              {isRecording ? 'Recording...' : 'Start Recording'}
            </button>
            <button
              onClick={stopRecording}
              disabled={!isRecording}
              className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
            >
              Stop Recording
            </button>
          </div>
          
          <button
            onClick={endCall}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
          >
            End Call
          </button>
          
          {transcript && (
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <h3 className="font-semibold mb-2">Conversation:</h3>
              <p className="text-sm">{transcript}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VoiceCall;