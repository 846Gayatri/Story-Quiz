# Pip's Adventure: Story & Interactive Quiz App

A gamified, mobile-optimized kid-friendly single-screen application simulating a children's storybook and interactive learning module.

---

## 🚀 Quick Start
To launch the application locally:
1. Ensure you are in the project folder:
   ```bash
   cd "c:\Users\gayat\OneDrive\Desktop\Team-Hub-main\story app"
   ```
2. Open the dev server:
   ```bash
   npm run dev
   ```
3. Visit the local URL: **[http://localhost:5173/](http://localhost:5173/)**

---

## 🛠️ Architecture & Technical Decisions

### 1. Framework Choice
We selected **React + Vite** with **Vanilla CSS** to construct this app:
* **Environment Alignment**: Since Flutter and Swift compilers were not configured in the host environment's path, React + Vite allowed us to construct a high-performance single-screen mobile application within a physical **device mockup shell**.
* **Zero Dependency Audio**: We implemented the **Web Audio API** to synthesize all UI feedback sounds (click, correct, wrong) programmatically in real-time, resulting in a **0-byte asset payload** and zero load latency.
* **Instant TTS**: The browser's native **Web Speech API (`speechSynthesis`)** was utilized to read the story, ensuring local synthesis without network requests or API costs.

### 2. Transition State (Audio Ending ➡️ Quiz Appearing)
* We bound the `onend` callback to the `SpeechSynthesisUtterance` instance.
* Upon narration completion, the callback resets the highlighted word tracker and triggers a React state update: `setAppState('quiz')`.
* To ensure the transition is smooth and child-friendly, a subtle `300ms` CSS pop-in animation reveals the quiz card.

### 3. Data-Driven Quiz Engine
* The `<QuizCard>` is completely data-driven. It accepts a JSON structure:
  ```json
  {
    "question": "What colour was Pip the Robot's lost gear?",
    "options": ["Red", "Green", "Blue", "Yellow"],
    "answer": "Blue"
  }
  ```
* **Dynamic Options Rendering**: It dynamically renders option buttons mapping to the array index, adjusting the grid size automatically (tested for 3, 4, and 5 options).
* **Testing Sandbox**: A hidden **Dev Sandbox** drawer is provided at the bottom of the screen. You can tap Q1, Q2, or Q3 to swap the question payload in real-time, verifying that the UI adapts automatically to different lengths without any hardcoded layouts.

### 4. Audio Caching Approach
If integrated with a remote voice API (e.g., ElevenLabs or AWS Polly):
* **Service Worker + Cache Storage**: We would register a Service Worker that intercepts audio API fetches. It would calculate a SHA-256 hash of the story text and store the returned audio binary (MP3/WAV) in the Cache Storage API under that hash key.
* **Fallback**: On subsequent plays, the Service Worker serves the audio directly from local Cache storage, saving API costs and providing offline support.

### 5. Audio Loading and Failure States
* **Loading State**: When the user taps the speech button, a 1-second preparation state is triggered (simulating voice compiler latency). The button displays a rotating spinner and a pulsing state, and the AI Buddy enters a "preparing" face.
* **Failure Handling**: If the speech engine throws an error (e.g., blocked by user gesture or engine failure), the app catches the `onerror` event, updates the state to `error`, and displays a friendly error banner: *"Pip lost his voice connection. Tap Retry!"*. It prevents hangs and keeps the button interactive.
* **Simulate Failure**: You can check the **Simulate Audio/Network Failure** box in the Dev Sandbox to test this retry flow.

### 6. Performance & Mobile Optimizations
To stay lightweight on mid-range Android devices, we applied several constraints:
* **HTML5 Canvas Confetti**: Confetti is simulated on a single 2D Canvas using `requestAnimationFrame`. This performs at a locked 60fps compared to rendering 100 separate CSS DOM nodes, which causes layout thrashing and garbage collection spikes.
* **GPU Compositing**: Shake and pop animations utilize CSS `transform: translate3d()` and `scale()`, offloading card animations to the device GPU.
* **Asset Payload**: The AI Buddy is a custom-coded **inline SVG**, taking 0KB of network requests and rendering with vector-perfect clarity at any scale.

### 7. AI Usage & Judgment
* **AI Recommendation**: The assistant initially suggested importing external PNG/GIF image files for the AI Buddy.
* **Our Rejection**: We rejected this because loading external assets introduces network overhead, pixelation on retina screens, and breaks when offline. Instead, we coded the SVG paths inline. This enabled us to animate Pip's mouth in real-time to the speech rate and slide his lost blue gear into his chest plate dynamically upon winning the quiz.
* **Trial & Error**: We initially attempted to highlight story words using static timeouts. This was highly inaccurate because voice speaking rates differ across platforms. We resolved this by subscribing to the browser's native `onboundary` event, which reports the exact character index of the currently spoken word, ensuring perfectly synced text highlights.
