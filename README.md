# DUET - Digital Twin Technology

DUET is a high-fidelity digital twin application that simulates your parallel consciousness. It combines local and cloud-based AI models with web search capabilities to create an interactive chatbot that reflects your unique worldview and ideological biases.

## 🚀 Features

- **Identity Analysis**: Analyzes your bio and reference links to build a cognitive profile.
- **DUET Protocol**: Responses consist of `[[PRIMARY]]` (cognition), `[[META]]` (reflection), and `[[RESPONSE]]` (voice).
- **Automatic Sketching**: AI can generate abstract visualizations (`[[SKETCH]]`) of complex concepts.
- **Multi-Provider Support**: Integrate with LocalAI, Ollama, OpenRouter, Google Gemini, and Hugging Face.
- **Knowledge Base**: Add custom context nodes (notes, links) to ground the simulation.
- **Futuristic UI**: Glassmorphic design with holographic effects and markdown support.

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn
- (Optional) [Ollama](https://ollama.com/) or [LocalAI](https://localai.io/) for local execution.

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>
cd duet-app

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Provider Configuration

#### Cloud Providers
- **OpenRouter**: Get an API key from [openrouter.ai](https://openrouter.ai/). Provides access to Claude, GPT-4, Llama 3, etc.
- **Google Gemini**: Get an API key from [Google AI Studio](https://aistudio.google.com/).
- **Hugging Face**: Create an Access Token in your [Hugging Face Settings](https://huggingface.co/settings/tokens).

#### Local Providers
- **Ollama**:
  1. Install Ollama.
  2. Run `ollama serve`.
  3. Pull models: `ollama pull llama3`.
  4. Ensure the endpoint (default: `http://localhost:11434`) is accessible from the browser (CORS might need configuration).
- **LocalAI**:
  1. Follow LocalAI setup instructions.
  2. Set the endpoint in DUET Settings (default: `http://localhost:8080`).

## 🧠 Usage

1. **Onboarding**: Enter your name and a detailed bio. The AI will analyze this to create your "Parallel Consciousness".
2. **Simulation**: Chat with your twin. It will think, reflect, and respond as you would.
3. **Knowledge Base**: Use the sidebar to add links or notes that you want your twin to be aware of.
4. **Settings**: Switch models or update API keys at any time.

## 🧪 Technical Details

- **Tech Stack**: React 19, TypeScript, Vite, Tailwind CSS 4.
- **Markdown**: Supports GFM (GitHub Flavored Markdown) in chat responses.
- **Storage**: All data is persisted locally in your browser's `localStorage`.

## 📄 License
MIT
