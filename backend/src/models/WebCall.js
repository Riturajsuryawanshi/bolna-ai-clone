class WebCall {
  constructor(data) {
    this.id = data.id || Date.now().toString();
    this.agentId = data.agentId;
    this.type = 'web_call';
    this.status = data.status || 'completed';
    this.startTime = data.startTime || new Date();
    this.endTime = data.endTime || new Date();
    this.duration = data.duration || 0;
    this.transcript = data.transcript || [];
    this.createdAt = data.createdAt || new Date();
  }

  static create(callData) {
    return new WebCall(callData);
  }

  static findById(id) {
    // Mock implementation - replace with actual database query
    return null;
  }

  static findByAgentId(agentId) {
    // Mock implementation - replace with actual database query
    return [];
  }

  save() {
    // Mock implementation - replace with actual database save
    console.log('Saving web call:', this);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      agentId: this.agentId,
      type: this.type,
      status: this.status,
      startTime: this.startTime,
      endTime: this.endTime,
      duration: this.duration,
      transcript: this.transcript,
      createdAt: this.createdAt
    };
  }
}

module.exports = WebCall;