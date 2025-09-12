import { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import SimplePeer from 'simple-peer';

export const useWebCall = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [callStatus, setCallStatus] = useState('idle'); // idle, connecting, active, ended
  const [transcript, setTranscript] = useState([]);
  const [error, setError] = useState(null);

  const socketRef = useRef(null);
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    socketRef.current = io(process.env.REACT_APP_API_URL || 'http://localhost:5001');
    
    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('call-ready', (data) => {
      setCallStatus('active');
      setIsCallActive(true);
    });

    socketRef.current.on('audio-response', (data) => {
      // Play AI response audio
      playAudioResponse(data.audio);
      
      // Add to transcript
      setTranscript(prev => [...prev, {
        speaker: 'agent',
        text: data.text,
        timestamp: new Date().toISOString()
      }]);
    });

    socketRef.current.on('call-ended', () => {
      endCall();
    });

    socketRef.current.on('error', (error) => {
      setError(error.message);
      setCallStatus('error');
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const startCall = useCallback(async (agentId) => {
    try {
      setCallStatus('connecting');
      setError(null);
      setTranscript([]);

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      streamRef.current = stream;

      // Setup audio processing
      setupAudioProcessing(stream);

      // Join call room
      socketRef.current.emit('join-call', { agentId });

    } catch (error) {
      console.error('Error starting call:', error);
      setError('Failed to start call: ' + error.message);
      setCallStatus('error');
    }
  }, []);

  const endCall = useCallback(() => {
    setCallStatus('ended');
    setIsCallActive(false);

    // Stop audio processing
    if (processorRef.current) {
      processorRef.current.disconnect();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    // Emit end call
    if (socketRef.current) {
      socketRef.current.emit('end-call');
    }

    // Reset state
    setTimeout(() => {
      setCallStatus('idle');
      setTranscript([]);
    }, 2000);
  }, []);

  const setupAudioProcessing = (stream) => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContextRef.current.createMediaStreamSource(stream);
    
    // Create script processor for audio data
    processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    processorRef.current.onaudioprocess = (event) => {
      if (callStatus !== 'active') return;
      
      const inputBuffer = event.inputBuffer;
      const inputData = inputBuffer.getChannelData(0);
      
      // Only process if there's actual audio content
      if (hasAudio(inputData)) {
        // Convert to 16-bit PCM WAV format
        const wavBuffer = createWavBuffer(inputData, 16000);
        
        // Send audio data to server
        if (socketRef.current) {
          socketRef.current.emit('audio-data', wavBuffer);
        }
      }
    };
    
    source.connect(processorRef.current);
    processorRef.current.connect(audioContextRef.current.destination);
  };

  const hasAudio = (buffer) => {
    // Enhanced voice activity detection
    let sum = 0;
    let peak = 0;
    for (let i = 0; i < buffer.length; i++) {
      const abs = Math.abs(buffer[i]);
      sum += abs;
      if (abs > peak) peak = abs;
    }
    const average = sum / buffer.length;
    return average > 0.01 && peak > 0.1; // More robust threshold
  };
  
  const createWavBuffer = (audioData, sampleRate) => {
    const length = audioData.length;
    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);
    
    // WAV header
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, length * 2, true);
    
    // Convert audio data to 16-bit PCM
    let offset = 44;
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, audioData[i]));
      view.setInt16(offset, sample * 0x7FFF, true);
      offset += 2;
    }
    
    return buffer;
  };

  const playAudioResponse = (audioBuffer) => {
    if (!audioBuffer || audioBuffer.length === 0) return;
    
    try {
      // Handle both base64 string and buffer
      let audioData;
      if (typeof audioBuffer === 'string') {
        // Base64 string
        const binaryString = atob(audioBuffer);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        audioData = bytes.buffer;
      } else {
        // Already a buffer
        audioData = audioBuffer;
      }
      
      const audioBlob = new Blob([audioData], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.play().catch(error => {
        console.error('Error playing audio:', error);
      });
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };
    } catch (error) {
      console.error('Error processing audio response:', error);
    }
  };

  return {
    isConnected,
    isCallActive,
    callStatus,
    transcript,
    error,
    startCall,
    endCall
  };
};