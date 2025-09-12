const { v4: uuidv4 } = require('uuid');

// In-memory storage for development
const storage = {
  users: [],
  agents: [
    {
      id: 'sample-agent-1',
      user_id: 'default-user',
      config: {
        name: 'Sales Assistant',
        type: 'sales',
        prompt: 'You are a friendly sales assistant. Help customers understand our products and guide them through the purchase process.',
        llmModel: 'anthropic/claude-3.5-sonnet',
        elevenlabsVoice: '21m00Tcm4TlvDq8ikWAM',
        providers: {
          llm: 'openrouter',
          tts: 'elevenlabs',
          asr: 'whisper'
        }
      },
      created_at: new Date().toISOString()
    },
    {
      id: 'sample-agent-2',
      user_id: 'default-user',
      config: {
        name: 'Customer Support',
        type: 'support',
        prompt: 'You are a helpful customer support agent. Assist customers with their questions and resolve issues professionally.',
        llmModel: 'openai/gpt-4o',
        elevenlabsVoice: 'EXAVITQu4vr4xnSDxMaL',
        providers: {
          llm: 'openrouter',
          tts: 'elevenlabs',
          asr: 'whisper'
        }
      },
      created_at: new Date().toISOString()
    }
  ],
  calls: []
};

class DatabaseModels {
  // Users
  static async createUser(userData) {
    const user = { id: uuidv4(), ...userData, created_at: new Date().toISOString() };
    storage.users.push(user);
    return user;
  }

  static async getUserByAuthId(authId) {
    return storage.users.find(u => u.auth_id === authId) || null;
  }

  // Agents
  static async createAgent(agentData) {
    const agent = { 
      id: agentData.id || uuidv4(), 
      ...agentData, 
      created_at: agentData.created_at || new Date().toISOString() 
    };
    storage.agents.push(agent);
    return agent;
  }

  static async getAgentsByUserId(userId) {
    return storage.agents
      .filter(a => a.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  static async getAgentById(id, userId) {
    return storage.agents.find(a => a.id === id && a.user_id === userId) || null;
  }

  static async updateAgent(id, userId, updates) {
    const index = storage.agents.findIndex(a => a.id === id && a.user_id === userId);
    if (index === -1) throw new Error('Agent not found');
    
    storage.agents[index] = { ...storage.agents[index], ...updates };
    return storage.agents[index];
  }

  static async deleteAgent(id, userId) {
    const index = storage.agents.findIndex(a => a.id === id && a.user_id === userId);
    if (index === -1) throw new Error('Agent not found');
    
    storage.agents.splice(index, 1);
  }

  // Calls
  static async createCall(callData) {
    const call = { 
      id: uuidv4(), 
      ...callData, 
      created_at: new Date().toISOString() 
    };
    storage.calls.push(call);
    return call;
  }

  static async getCallsByUserId(userId, limit = 50) {
    return storage.calls
      .filter(c => c.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, limit)
      .map(call => {
        const agent = storage.agents.find(a => a.id === call.agent_id);
        return {
          ...call,
          agents: agent ? { name: agent.config?.name, config: agent.config } : null
        };
      });
  }

  static async updateCall(id, updates) {
    const index = storage.calls.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Call not found');
    
    storage.calls[index] = { ...storage.calls[index], ...updates };
    return storage.calls[index];
  }

  static async getCallById(id, userId) {
    const call = storage.calls.find(c => c.id === id && c.user_id === userId);
    if (!call) return null;
    
    const agent = storage.agents.find(a => a.id === call.agent_id);
    return {
      ...call,
      agents: agent ? { name: agent.config?.name, config: agent.config } : null
    };
  }
}

module.exports = DatabaseModels;