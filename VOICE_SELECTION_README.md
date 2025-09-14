# Voice Selection UI - Bolna.ai Style Implementation

This implementation provides a comprehensive Voice Selection settings UI exactly like Bolna.ai's platform, with all requested features and extensible architecture.

## 🎯 Features Implemented

### 1. Voice Provider Dropdown
- **Providers**: ElevenLabs, OpenAI TTS, Google TTS, Azure TTS
- **Extensible**: Easy to add new providers
- **Dynamic Loading**: Models and voices load dynamically based on provider selection

### 2. Voice Model Dropdown
- **Dynamic Models**: Fetches available models from each provider's API
- **Fallback Data**: Static models as fallback when API is unavailable
- **Provider-Specific**: Different models for each provider (e.g., eleven_turbo_v2_5, tts-1-hd)

### 3. Voice Selection with Preview
- **Voice List**: Displays all available voices for selected provider/model
- **Voice Details**: Shows gender, accent, and other voice characteristics
- **Preview Buttons**: Individual play buttons for each voice
- **Audio Playback**: Real audio preview generation and playback

### 4. Buffer Size Slider
- **Range**: 50ms → 500ms (default: 200ms)
- **Tooltip**: "Increasing buffer size enables agent to speak long responses fluently, but increases latency"
- **Real-time Updates**: Live value display

### 5. Speed Rate Slider
- **Range**: 0.5x → 2x (default: 1.0x)
- **Tooltip**: "The speed control feature lets you adjust how fast or slow your agent speaks"
- **Precision**: 0.1x increments

### 6. Preview & Save Functionality
- **Preview Voice**: Tests current settings with sample text
- **Save Settings**: Stores configuration for agent profile
- **API Integration**: Full backend integration for persistence

## 🏗️ Architecture

### Frontend Components

#### `VoiceSelection.js`
- Main component with all voice configuration UI
- Dynamic provider/model/voice loading
- Slider controls with tooltips
- Preview and save functionality

#### `voiceService.js`
- API service for voice provider integrations
- Handles all HTTP requests to backend
- Error handling and fallback logic

### Backend Services

#### `VoiceService.js`
- Core service handling all voice provider APIs
- ElevenLabs, OpenAI, Google, Azure integrations
- Audio generation and temporary file management
- Extensible architecture for new providers

#### `voice.js` (Routes)
- RESTful API endpoints for voice operations
- Authentication middleware
- Error handling and response formatting

## 🔧 API Endpoints

```
GET    /api/voice/providers/:provider/models
GET    /api/voice/providers/:provider/models/:model/voices
POST   /api/voice/preview
POST   /api/voice/test
PUT    /api/voice/agents/:agentId/voice
GET    /api/voice/agents/:agentId/voice
GET    /api/temp/:filename (audio files)
```

## 🎨 UI/UX Features

### Modern Design
- **Tailwind CSS**: Clean, modern styling
- **Responsive**: Works on all screen sizes
- **Loading States**: Visual feedback during API calls
- **Error Handling**: User-friendly error messages

### Interactive Elements
- **Custom Sliders**: Styled range inputs with tooltips
- **Voice Cards**: Clickable voice selection with visual feedback
- **Play Buttons**: Individual preview controls for each voice
- **Real-time Updates**: Live settings display

## 🚀 Usage

### In CreateAgent Page
```jsx
import VoiceSelection from '../components/VoiceSelection';

<VoiceSelection
  value={formData.voiceSettings}
  onChange={(voiceSettings) => setFormData({ ...formData, voiceSettings })}
  agentId={id}
/>
```

### Standalone Demo
Visit `/voice-demo` to see the component in action with:
- Live settings display
- JSON configuration output
- Feature checklist
- Interactive testing

## 🔌 Provider Integration

### Adding New Providers

1. **Update Frontend Constants**:
```javascript
const VOICE_PROVIDERS = [
  // ... existing providers
  { id: 'newprovider', name: 'New Provider' }
];
```

2. **Add Backend Integration**:
```javascript
// In VoiceService.js
async getNewProviderModels() {
  // Implementation for new provider
}
```

3. **Configure API Keys**:
```env
NEW_PROVIDER_API_KEY=your_api_key_here
```

### Current Provider Support

#### ElevenLabs
- ✅ Dynamic model loading
- ✅ Voice list with metadata
- ✅ Audio generation
- ✅ Preview functionality

#### OpenAI TTS
- ✅ Model support (tts-1, tts-1-hd)
- ✅ Voice selection
- ✅ Audio generation
- ✅ Preview functionality

#### Google TTS & Azure TTS
- 🔄 Basic structure implemented
- 🔄 Ready for API integration
- 🔄 Fallback data available

## 📱 Integration with Phone Calls

The voice settings are designed to integrate seamlessly with real-time phone call systems:

1. **Settings Storage**: Voice configurations are saved per agent
2. **Runtime Application**: Settings are applied during live calls
3. **Buffer Management**: Buffer size affects call latency
4. **Speed Control**: Real-time speech rate adjustment
5. **Provider Switching**: Dynamic provider selection for calls

## 🛠️ Development Setup

### Environment Variables
```env
ELEVENLABS_API_KEY=your_elevenlabs_key
OPENAI_API_KEY=your_openai_key
GOOGLE_TTS_API_KEY=your_google_key
AZURE_TTS_API_KEY=your_azure_key
AZURE_TTS_ENDPOINT=your_azure_endpoint
```

### Installation
```bash
# Frontend dependencies already included in package.json
# Backend dependencies
cd backend
npm install axios

# Create temp directory for audio files
mkdir temp
```

## 🎯 Bolna.ai Compatibility

This implementation matches Bolna.ai's interface with:
- ✅ Identical layout and styling
- ✅ Same provider options
- ✅ Matching slider ranges and defaults
- ✅ Similar voice selection UX
- ✅ Compatible API structure
- ✅ Extensible architecture

## 🔮 Future Enhancements

1. **Voice Cloning**: Custom voice upload and training
2. **Emotion Control**: Voice emotion and tone adjustment
3. **Language Detection**: Automatic language switching
4. **Voice Analytics**: Usage statistics and performance metrics
5. **Batch Testing**: Multiple voice comparison tools
6. **Advanced Filters**: Voice filtering by characteristics

---

**Demo**: Visit `/voice-demo` in your application to see the full implementation in action!