# LLM Settings Feature

This document describes the new LLM Settings section for the Bolna AI call agent dashboard, similar to the Bolna.ai platform.

## Features Implemented

### 1. **Choose LLM Provider Dropdown**
- ✅ Dropdown list to select provider (OpenAI, Mistral, Google, Anthropic, OpenRouter)
- ✅ Support for both free and paid models available on OpenRouter
- ✅ Dynamic model list updates based on chosen provider

### 2. **Choose Model Dropdown**
- ✅ Display all models from selected provider including:
  - Free models from OpenRouter (e.g., `mistralai/mistral-small-3.1-24b-instruct:free`)
  - Paid options like `openai/gpt-4o`, `anthropic/claude-3.5-sonnet`
- ✅ Future extensibility to add/remove models easily
- ✅ Visual indicators for free vs paid models

### 3. **Tokens Generated Slider**
- ✅ Slider to control maximum tokens generated per response
- ✅ Range: 100 → 4000 (default ~750)
- ✅ Tooltip: "Increasing tokens enables longer responses but increases latency"

### 4. **Temperature Slider**
- ✅ Slider to control creativity/randomness of model outputs
- ✅ Range: 0.0 → 1.0 (default ~0.4)
- ✅ Tooltip: "Increasing temperature enables heightened creativity but increases chance of deviation"

### 5. **Save Agent Settings**
- ✅ "Save Agent" button that stores provider, model, tokens, and temperature settings
- ✅ Backend API endpoint for persisting settings

### 6. **Testing Options**
- ✅ "Test via Chat" → Real-time chatbox for testing selected model
- ✅ "Test via Web Call (Beta)" → Simulated phone call with STT + TTS integration
- ✅ Live transcript display during web calls
- ✅ Call duration tracking and status indicators

### 7. **UI Requirements**
- ✅ Layout mirrors Bolna.ai LLM tab structure
- ✅ Modern minimal UI using React + Tailwind
- ✅ Tabs: Agent | LLM | Audio | Engine | Call | Tools

## File Structure

### Frontend Components
```
src/
├── components/
│   ├── ui/
│   │   └── slider.jsx              # Reusable slider component
│   ├── LLMSettings.jsx             # Main LLM settings component
│   └── WebCallTester.jsx           # Web call testing component
├── services/
│   ├── llmService.js               # LLM provider and model management
│   └── api.js                      # Updated with LLM endpoints
└── pages/
    └── CreateAgent.js              # Updated to integrate LLM settings
```

### Backend API
```
backend/src/
├── routes/
│   ├── agents.js                   # Updated with LLM settings endpoint
│   └── llm.js                      # New LLM testing and model endpoints
└── server.js                       # Updated to include LLM routes
```

## API Endpoints

### LLM Settings
- `PUT /api/agent/:id/llm-settings` - Save LLM settings for an agent
- `POST /api/llm/chat` - Test chat with selected model
- `GET /api/llm/models/:provider` - Get available models for a provider

## Installation

1. **Install Dependencies**
   ```bash
   # Run the installation script
   install-llm-dependencies.bat
   
   # Or manually:
   cd bolna/frontend
   npm install @radix-ui/react-slider@^1.1.2
   
   cd ../backend
   npm install
   ```

2. **Environment Setup**
   Add to your `.env` file:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   FRONTEND_URL=http://localhost:3000
   ```

3. **Start the Application**
   ```bash
   # Backend
   cd bolna/backend
   npm run dev
   
   # Frontend (in another terminal)
   cd bolna/frontend
   npm start
   ```

## Usage

1. **Navigate to Agent Creation/Editing**
   - Go to `/agents` and create a new agent or edit an existing one
   - Click on the "LLM" tab

2. **Configure LLM Settings**
   - Select your preferred provider from the dropdown
   - Choose a model (free models are clearly marked)
   - Adjust tokens and temperature using the sliders
   - Click "Save Agent Settings" to persist your configuration

3. **Test Your Configuration**
   - Use "Test via Chat" for quick text-based testing
   - Use "Test via Web Call (Beta)" for full voice simulation
   - Monitor live transcripts and call metrics

## Provider Support

### OpenRouter (Recommended)
- **Free Models**: Mistral Small 3.1, Gemini 2.0 Flash, LLaMA 3.2 3B, etc.
- **Paid Models**: GPT-4o, Claude 3.5 Sonnet, LLaMA 3.1 405B, etc.
- **API Key Required**: Set `OPENROUTER_API_KEY` in environment

### Direct Providers
- **OpenAI**: GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo
- **Anthropic**: Claude 3.5 Sonnet, Claude 3.5 Haiku
- **Google**: Gemini Pro 1.5, Gemini Flash
- **Mistral**: Mistral Large, Medium, Small

## Features in Detail

### Model Selection
- Models are categorized as "Free" or "Paid"
- Free models don't require API credits
- Visual badges indicate model type
- Automatic model switching when changing providers

### Slider Controls
- **Tokens**: Controls response length (100-4000 tokens)
- **Temperature**: Controls creativity (0.0-1.0)
- Real-time value display
- Helpful tooltips explaining impact

### Testing Interface
- **Chat Testing**: Real-time conversation with selected model
- **Web Call Testing**: Full voice simulation with STT/TTS
- **Live Metrics**: Call duration, connection status, transcript
- **Settings Display**: Current configuration shown during tests

### Persistence
- Settings are saved per agent
- Automatic loading of saved configurations
- Backend database integration

## Troubleshooting

### Common Issues

1. **"OpenRouter API key not configured"**
   - Add `OPENROUTER_API_KEY` to your `.env` file
   - Restart the backend server

2. **Models not loading**
   - Check network connection
   - Verify API endpoints are accessible
   - Check browser console for errors

3. **Web call not working**
   - Allow microphone permissions in browser
   - Check if WebRTC is supported
   - Verify backend WebSocket connection

### Development Notes

- The system is designed for easy extensibility
- New providers can be added to `llmService.js`
- Model lists are dynamically managed
- All components use consistent Tailwind styling

## Future Enhancements

- [ ] Model performance metrics
- [ ] Cost estimation for paid models
- [ ] Batch testing capabilities
- [ ] Custom model fine-tuning integration
- [ ] Advanced prompt templates
- [ ] Model comparison tools

## Support

For issues or questions about the LLM Settings feature:
1. Check the browser console for errors
2. Verify all dependencies are installed
3. Ensure environment variables are set correctly
4. Test with a simple free model first