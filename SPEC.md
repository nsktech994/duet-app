# Duet - Digital Twin Technology Application Specification

## 1. Project Overview

**Project Name:** Duet - Digital Twin  
**Type:** Web Application (React + Node.js)  
**Core Functionality:** A high-fidelity digital twin application that simulates a user's parallel consciousness, combining local and cloud AI models with web search capabilities to create an interactive chatbot that reflects the user's unique worldview and ideological biases.  
**Target Users:** Users seeking to create a digital representation of themselves that can engage in conversations and generate content reflecting their specific perspective.

---

## 2. UI/UX Specification

### Layout Structure

**Main Pages:**
1. **Onboarding Page** - Initial user profile setup with LLM provider selection
2. **Simulation Page** - Main chat interface with digital twin
3. **Settings Page** - Provider/model selection, profile editing, settings

**Responsive Breakpoints:**
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Visual Design

**Color Palette:**
- Background Primary: `#0a0a0f` (deep space black)
- Background Secondary: `#12121a` (dark panel)
- Background Tertiary: `#1a1a2e` (card background)
- Accent Primary: `#00f0ff` (cyan holographic)
- Accent Secondary: `#ff00aa` (magenta holographic)
- Accent Tertiary: `#7b2cbf` (purple)
- Text Primary: `#e0e0e0` (light gray)
- Text Secondary: `#8888aa` (muted purple-gray)
- Border: `#2a2a4a` (subtle border)
- Success: `#00ff88` (green)
- Error: `#ff4466` (red)

**Typography:**
- Headings: 'Orbitron', sans-serif (futuristic)
- Body: 'Rajdhani', sans-serif (tech readable)
- Code/Mono: 'JetBrains Mono', monospace
- Font Sizes:
  - H1: 2.5rem
  - H2: 1.75rem
  - H3: 1.25rem
  - Body: 1rem
  - Small: 0.875rem

**Spacing System:**
- Base unit: 4px
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px

**Visual Effects:**
- Glow effects on interactive elements (box-shadow with accent colors)
- Subtle gradient overlays
- Holographic shimmer animation on key UI elements
- Glassmorphism panels with backdrop-blur

### Components

**Onboarding Components:**
- ProfileForm - Name, bio, reference links inputs
- ProviderSelector - Card-based provider selection (LocalAI, Ollama, OpenRouter, Gemini, HuggingFace)
- ModelSelector - Dynamic model list based on provider
- AvatarPreview - Generated avatar display
- ProgressIndicator - Step progress

**Simulation Components:**
- ChatContainer - Message display area with scroll
- MessageBubble - User and AI messages with DUET protocol display
- InputArea - Text input with attachment support
- Sidebar - Context nodes, knowledge base toggle
- SketchModal - Generated sketch display

**Shared Components:**
- Button - Primary, secondary, ghost variants
- Input - Text, textarea, file upload
- Modal - Confirmation, settings, image preview
- Toggle - On/off switches
- Select - Dropdown for selections
- LoadingSpinner - Loading states
- Toast - Notifications

**Component States:**
- Default, Hover (glow effect), Active (pressed), Disabled (opacity 0.5), Loading (spinner)

---

## 3. Functionality Specification

### Core Features

**1. User Profile Management:**
- Create profile with name, bio, reference links
- Edit profile information
- Select preferred LLM provider and model
- Store profile in file-based JSON

**2. Digital Personification (Identity Analysis):**
- Analyze user bio and links for:
  - Key concepts and themes
  - Ideological biases and values
  - Linguistic patterns (tone, vocabulary, sentence structure)
- Generate Cognitive Profile for persona
- Dynamic persona refinement through interactions

**3. Model Selection:**
- Provider options: LocalAI, Ollama, OpenRouter, Gemini, HuggingFace
- Dynamic model list per provider
- Save preferred model selection
- Model capability display (text, vision, image generation)

**4. Chat with Digital Twin (DUET PROTOCOL):**
- Three-part response format:
  - `[[PRIMARY]]` - Immediate cognitive response
  - `[[META]]` - Reflective philosophical thought
  - `[[RESPONSE]]` - Final spoken message
- Context window management
- Web search integration for current information
- Attachment handling (images, documents)
- Context nodes (Active Ideological Data)

**5. Web Search Integration:**
- Open-source search (SearXNG/DuckDuckGo) for most providers
- Gemini native web search
- Dynamic retrieval during conversation
- URL content fetching and summarization

**6. Content Generation:**
- Avatar generation (holographic pixel art portrait)
- Sketch generation (concept visualizations with [[SKETCH]] tag)
- Image generation via LocalAI, OpenRouter, or HuggingFace

### User Interactions & Flows

**Onboarding Flow:**
1. Welcome screen with app introduction
2. Profile form (name, bio, links)
3. Provider selection
4. Model selection
5. Identity analysis (AI processes profile)
6. Avatar generation
7. Complete → Simulation page

**Chat Flow:**
1. User types message or attaches file
2. System adds to message history
3. AI generates response with DUET protocol
4. Display response with PRIMARY, META, RESPONSE sections
5. If [[SKETCH]] tag present, generate and display image

### Data Handling

**Storage Structure:**
```
/data
  /profiles
    {userId}.json
  /chats
    {chatId}.json
  /knowledge
    {userId}.json
  /settings.json
```

**Data Models:**
- UserProfile, Chat, Message, ContextNode, CognitiveProfile

### Edge Cases
- API key not configured → Show setup prompt
- Model unavailable → Fallback suggestion
- Network error → Retry with exponential backoff
- Large context → Truncate with summary
- Invalid file attachment → Error message

---

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Dark futuristic theme with cyan/magenta accents applied
- [ ] Holographic glow effects on buttons and cards
- [ ] Smooth transitions and animations
- [ ] Responsive layout works on all breakpoints
- [ ] DUET protocol displays with clear sectioning

### Functional Checkpoints
- [ ] User can create profile with name, bio, links
- [ ] User can select AI provider and model
- [ ] Chat messages display correctly
- [ ] AI responses follow DUET PROTOCOL format
- [ ] Web search provides current information
- [ ] Avatar and sketch generation works
- [ ] Data persists in file-based storage

### Technical Checkpoints
- [ ] TypeScript types properly defined
- [ ] All API integrations implemented
- [ ] Error handling in place
- [ ] Loading states displayed
- [ ] Build passes without errors