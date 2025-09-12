const { Server } = require('socket.io');
const DatabaseModels = require('../models/database');
const webCallService = require('./webCallService');

class WebRTCService {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST"]
      }
    });

    this.activeCalls = new Map();
    this.setupSocketHandlers();
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      socket.on('join-call', async (data) => {
        const { agentId, userId } = data;
        
        try {
          const agent = await DatabaseModels.getAgentById(agentId, userId);
          if (!agent) {
            socket.emit('error', { message: 'Agent not found' });
            return;
          }

          // Create call record
          const call = await DatabaseModels.createCall({
            agent_id: agentId,
            user_id: userId,
            status: 'active',
            started_at: new Date().toISOString(),
            transcript: []
          });

          this.activeCalls.set(socket.id, {
            callId: call.id,
            agentId,
            userId,
            agent: agent.config || agent,
            transcript: [],
            startTime: new Date().toISOString()
          });
          
          webCallService.startCall(socket.id, agentId);

          socket.emit('call-ready', { callId: call.id });
        } catch (error) {
          console.error('Join call error:', error);
          socket.emit('error', { message: 'Failed to start call' });
        }
      });

      socket.on('webrtc-offer', (data) => {
        socket.broadcast.emit('webrtc-offer', data);
      });

      socket.on('webrtc-answer', (data) => {
        socket.broadcast.emit('webrtc-answer', data);
      });

      socket.on('webrtc-ice-candidate', (data) => {
        socket.broadcast.emit('webrtc-ice-candidate', data);
      });

      socket.on('audio-data', async (audioData) => {
        const callData = this.activeCalls.get(socket.id);
        if (!callData) return;

        try {
          const result = await webCallService.processAudioChunk(
            socket.id, 
            audioData, 
            callData.agent
          );
          
          if (result) {
            console.log('User said:', result.transcript);
            console.log('AI response:', result.agentResponse);
            
            // Add to transcript
            callData.transcript.push(
              {
                speaker: 'user',
                text: result.transcript,
                timestamp: new Date().toISOString()
              },
              {
                speaker: 'agent',
                text: result.agentResponse,
                timestamp: new Date().toISOString()
              }
            );

            // Send response back to client
            socket.emit('audio-response', {
              text: result.agentResponse,
              audio: result.audioResponse,
              transcript: result.transcript
            });
          }
        } catch (error) {
          console.error('Audio processing error:', error);
          socket.emit('error', { message: 'Failed to process audio' });
        }
      });

      socket.on('end-call', async () => {
        const callData = this.activeCalls.get(socket.id);
        if (!callData) return;

        try {
          // Update call record
          await DatabaseModels.updateCall(callData.callId, {
            status: 'completed',
            ended_at: new Date().toISOString(),
            transcript: callData.transcript,
            duration: Math.floor((Date.now() - new Date(callData.startTime)) / 1000)
          });

          this.activeCalls.delete(socket.id);
          socket.emit('call-ended');
        } catch (error) {
          console.error('End call error:', error);
        }
      });

      socket.on('disconnect', async () => {
        console.log('Client disconnected:', socket.id);
        
        const callData = this.activeCalls.get(socket.id);
        if (callData) {
          try {
            await DatabaseModels.updateCall(callData.callId, {
              status: 'disconnected',
              ended_at: new Date().toISOString(),
              transcript: callData.transcript
            });
          } catch (error) {
            console.error('Disconnect cleanup error:', error);
          }
          
          this.activeCalls.delete(socket.id);
        }
      });
    });
  }
}

module.exports = WebRTCService;