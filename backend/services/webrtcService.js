const { v4: uuidv4 } = require('uuid');

class WebRTCService {
  constructor() {
    this.activeCalls = new Map();
    this.iceServers = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ];
  }

  // Create a new call session
  createCallSession(userId) {
    const callId = uuidv4();
    const session = {
      id: callId,
      userId,
      status: 'created',
      createdAt: new Date(),
      conversationHistory: [],
      audioBuffer: [],
      isRecording: false
    };

    this.activeCalls.set(callId, session);
    return session;
  }

  // Get call session
  getCallSession(callId) {
    return this.activeCalls.get(callId);
  }

  // Update call status
  updateCallStatus(callId, status) {
    const session = this.activeCalls.get(callId);
    if (session) {
      session.status = status;
      session.updatedAt = new Date();
    }
    return session;
  }

  // Add message to conversation history
  addToConversation(callId, role, content) {
    const session = this.activeCalls.get(callId);
    if (session) {
      session.conversationHistory.push({
        role,
        content,
        timestamp: new Date()
      });
      
      // Keep only last 10 messages for performance
      if (session.conversationHistory.length > 10) {
        session.conversationHistory = session.conversationHistory.slice(-10);
      }
    }
  }

  // Handle audio data
  handleAudioData(callId, audioData) {
    const session = this.activeCalls.get(callId);
    if (session && session.isRecording) {
      session.audioBuffer.push(audioData);
    }
  }

  // Start recording audio
  startRecording(callId) {
    const session = this.activeCalls.get(callId);
    if (session) {
      session.isRecording = true;
      session.audioBuffer = [];
    }
  }

  // Stop recording and get audio buffer
  stopRecording(callId) {
    const session = this.activeCalls.get(callId);
    if (session) {
      session.isRecording = false;
      const audioBuffer = Buffer.concat(session.audioBuffer);
      session.audioBuffer = [];
      return audioBuffer;
    }
    return null;
  }

  // End call session
  endCall(callId) {
    const session = this.activeCalls.get(callId);
    if (session) {
      session.status = 'ended';
      session.endedAt = new Date();
      
      // Clean up after 5 minutes
      setTimeout(() => {
        this.activeCalls.delete(callId);
      }, 5 * 60 * 1000);
    }
    return session;
  }

  // Get ICE servers configuration
  getIceServers() {
    return this.iceServers;
  }

  // Generate WebRTC offer/answer handling
  handleWebRTCSignaling(callId, signalingData) {
    const session = this.activeCalls.get(callId);
    if (!session) {
      throw new Error('Call session not found');
    }

    // Store signaling data for the session
    if (!session.signalingData) {
      session.signalingData = [];
    }
    
    session.signalingData.push({
      ...signalingData,
      timestamp: new Date()
    });

    return session;
  }

  // Get active calls count
  getActiveCallsCount() {
    return Array.from(this.activeCalls.values())
      .filter(call => call.status === 'active').length;
  }

  // Get call statistics
  getCallStats(callId) {
    const session = this.activeCalls.get(callId);
    if (!session) return null;

    const duration = session.endedAt 
      ? session.endedAt - session.createdAt 
      : Date.now() - session.createdAt;

    return {
      id: callId,
      userId: session.userId,
      status: session.status,
      duration: Math.floor(duration / 1000), // in seconds
      messageCount: session.conversationHistory.length,
      createdAt: session.createdAt,
      endedAt: session.endedAt
    };
  }
}

module.exports = new WebRTCService();