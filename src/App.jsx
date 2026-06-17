import React, { useState, useEffect, useRef } from 'react';
import AIBuddy from './components/AIBuddy';
import QuizCard from './components/QuizCard';
import Confetti from './components/Confetti';
import { sound } from './utils/sound';

// Pre-defined JSON questions to demonstrate data-driven rendering of different option counts
const MOCK_QUESTIONS = [
  {
    question: "What colour was Pip the Robot's lost gear?",
    options: ["Red", "Green", "Blue", "Yellow"],
    answer: "Blue"
  },
  {
    question: "Where did Pip lose his shiny blue gear?",
    options: ["Whispering Woods", "Sparkly Mountains", "Bubble Ocean"],
    answer: "Whispering Woods"
  },
  {
    question: "How many gears does Pip need to feel whole again?",
    options: ["One", "Two", "Three", "Four", "Five"],
    answer: "One"
  }
];

const STORY_TEXT = "Once upon a time, a clever little robot named Pip lost his shiny blue gear in the Whispering Woods...";

export default function App() {
  // Navigation & Game State
  const [appState, setAppState] = useState('story'); // 'story' | 'quiz' | 'success'
  
  // Audio Playback & TTS States
  const [audioState, setAudioState] = useState('idle'); // 'idle' | 'preparing' | 'playing' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [currentWordIdx, setCurrentWordIdx] = useState(-1);
  
  // AI Buddy State
  const [pipState, setPipState] = useState('idle'); // 'idle' | 'preparing' | 'speaking' | 'wrong' | 'success'
  
  // Quiz Card State
  const [animateShake, setAnimateShake] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  
  // Developer Sandbox Controls
  const [simulateAudioFail, setSimulateAudioFail] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  const utteranceRef = useRef(null);
  const storyWords = STORY_TEXT.split(' ');

  // Clean up SpeechSynthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Handler to speak story text
  const handleReadStory = () => {
    if (audioState !== 'idle') return;

    sound.playClick();
    setAudioState('preparing');
    setPipState('preparing');
    setErrorMsg('');
    setCurrentWordIdx(-1);

    // Simulate backend TTS API compilation delay (e.g. ElevenLabs latency)
    setTimeout(() => {
      // Check for developer simulation of a failure state
      if (simulateAudioFail) {
        setAudioState('error');
        setPipState('wrong');
        setErrorMsg("Oh no! The voice signal is too weak. Please check internet!");
        sound.playWrong();
        return;
      }

      if (!('speechSynthesis' in window)) {
        setAudioState('error');
        setPipState('wrong');
        setErrorMsg("TTS not supported on this browser.");
        sound.playWrong();
        return;
      }

      try {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(STORY_TEXT);
        utteranceRef.current = utterance;

        // Try to get a high quality child/friendly voice if available
        const voices = window.speechSynthesis.getVoices();
        const friendlyVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('google')) 
          || voices.find(v => v.lang.startsWith('en'));
        if (friendlyVoice) {
          utterance.voice = friendlyVoice;
        }

        utterance.rate = 0.85; // Speed adjustment for small children (clear, deliberate pronunciation)
        utterance.pitch = 1.2; // Slightly higher pitch for child-friendly warmth

        // Highlight words in real-time as TTS plays
        utterance.onboundary = (event) => {
          if (event.name === 'word') {
            const charIndex = event.charIndex;
            let currentLen = 0;
            let matchedIdx = -1;

            for (let i = 0; i < storyWords.length; i++) {
              if (charIndex >= currentLen && charIndex < currentLen + storyWords[i].length + 2) {
                matchedIdx = i;
                break;
              }
              currentLen += storyWords[i].length + 1;
            }

            if (matchedIdx !== -1) {
              setCurrentWordIdx(matchedIdx);
            }
          }
        };

        utterance.onend = () => {
          setAudioState('idle');
          setPipState('idle');
          setCurrentWordIdx(-1);
          
          // Smoothly reveal the quiz upon audio completion
          setTimeout(() => {
            setAppState('quiz');
          }, 300);
        };

        utterance.onerror = (e) => {
          console.error("SpeechSynthesisUtterance error", e);
          // Only show error if it's not a manual stop/cancel
          if (e.error !== 'interrupted') {
            setAudioState('error');
            setPipState('wrong');
            setErrorMsg("Pip lost his voice connection. Tap Retry!");
            sound.playWrong();
          }
        };

        setAudioState('playing');
        setPipState('speaking');
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error("TTS initiation failed", err);
        setAudioState('error');
        setPipState('wrong');
        setErrorMsg("Failed to start narration.");
        sound.playWrong();
      }
    }, 1000); // 1-second warming delay
  };

  // Skip narration to go straight to quiz
  const handleSkipNarration = () => {
    sound.playClick();
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setAudioState('idle');
    setPipState('idle');
    setCurrentWordIdx(-1);
    setAppState('quiz');
  };

  // Handle quiz submissions
  const handleQuizAnswer = (isCorrect) => {
    if (isCorrect) {
      // Confetti is triggered, buddy smiles, and success state is revealed
      setPipState('success');
      setTimeout(() => {
        setAppState('success');
      }, 600);
    } else {
      // Trigger card shake CSS animation
      setAnimateShake(true);
      setPipState('wrong');
      
      // Haptic feedback via vibration API
      if ('vibrate' in navigator) {
        navigator.vibrate([100, 50, 100]);
      }
      
      // Reset animations/states after keyframe ends
      setTimeout(() => {
        setAnimateShake(false);
      }, 500);

      setTimeout(() => {
        setPipState('idle');
      }, 2000);
    }
  };

  // Reset states to play again
  const handlePlayAgain = () => {
    sound.playClick();
    setAppState('story');
    setPipState('idle');
    setAudioState('idle');
    setCurrentWordIdx(-1);
  };

  return (
    <div className="phone-emulator animate-pop-in">
      <div className="phone-notch">
        <div className="phone-camera"></div>
        <div className="phone-speaker"></div>
      </div>

      <div className="phone-screen">
        {/* Confetti Overlay */}
        <Confetti active={appState === 'success'} />

        {/* AI Buddy (Pip the Robot) Header */}
        <AIBuddy state={pipState} />

        {/* Dynamic Card Container with Slide Transitions */}
        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          
          {/* STATE 1: Story Screen */}
          {appState === 'story' && (
            <div className="game-card animate-pop-in">
              <h3 className="game-title">📖 Pip's Adventure</h3>
              
              <div className="story-text">
                {storyWords.map((word, idx) => (
                  <span key={idx} className={currentWordIdx === idx ? 'active' : ''}>
                    {word}{' '}
                  </span>
                ))}
              </div>

              {/* TTS Trigger & State controls */}
              {audioState === 'error' && (
                <div className="alert-banner">
                  <span>{errorMsg}</span>
                  <button className="alert-close" onClick={() => setErrorMsg('')}>OK</button>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  className={`btn-3d ${audioState === 'preparing' || audioState === 'playing' ? 'disabled' : ''}`}
                  onClick={handleReadStory}
                >
                  {audioState === 'preparing' && <span className="spinner"></span>}
                  {audioState === 'playing' && '🔊 Speaking...'}
                  {audioState === 'idle' && '🗣️ Read Me a Story'}
                  {audioState === 'error' && '🔄 Try Again'}
                </button>

                <button 
                  className="btn-3d btn-yellow" 
                  onClick={handleSkipNarration}
                  style={{ fontSize: '1rem', padding: '10px' }}
                >
                  Let's Play the Quiz! ➡️
                </button>
              </div>
            </div>
          )}

          {/* STATE 2: Data-Driven Quiz Card */}
          {appState === 'quiz' && (
            <div className="animate-pop-in">
              <QuizCard
                questionData={MOCK_QUESTIONS[currentQuestionIdx]}
                onAnswer={handleQuizAnswer}
                animateShake={animateShake}
              />
            </div>
          )}

          {/* STATE 3: Success Celebration Card */}
          {appState === 'success' && (
            <div className="game-card success-view">
              <div className="success-badge">⚙️</div>
              <h2 className="game-title" style={{ color: '#0f766e' }}>Hooray! Success!</h2>
              <p style={{ fontSize: '1.1rem', color: '#334155', fontWeight: '500' }}>
                You found Pip's shiny blue gear! Look at him spin it happily in his chest! 🤖💙
              </p>
              <button className="btn-3d btn-mint" onClick={handlePlayAgain}>
                🎉 Play Again!
              </button>
            </div>
          )}
        </div>

        {/* Small Discreet developer drawer toggle */}
        <div className="dev-controls" onClick={() => setDevPanelOpen(!devPanelOpen)}>
          🛠️ Dev Sandbox {devPanelOpen ? '▲' : '▼'}
        </div>

        {/* Developer sandbox drawer */}
        {devPanelOpen && (
          <div style={{
            position: 'absolute',
            bottom: '30px',
            left: '0',
            right: '0',
            backgroundColor: '#ffffffec',
            borderTop: '3px solid #1e293b',
            padding: '16px',
            zIndex: 99,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            fontFamily: 'system-ui, sans-serif',
            fontSize: '12px',
            boxShadow: '0 -4px 10px rgba(0,0,0,0.1)'
          }}>
            <strong style={{ fontSize: '13px' }}>Testing controls</strong>
            
            {/* Fail Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Simulate Audio/Network Failure:</label>
              <input 
                type="checkbox" 
                checked={simulateAudioFail} 
                onChange={(e) => setSimulateAudioFail(e.target.checked)} 
              />
            </div>

            {/* Question Switcher (Verifies data-driven count of options) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span>Load Dynamic Backend Question:</span>
              <div style={{ display: 'flex', gap: '5px' }}>
                {MOCK_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentQuestionIdx(idx);
                      setAppState('quiz'); // instantly go to quiz to see changes
                      sound.playClick();
                    }}
                    style={{
                      flex: 1,
                      padding: '6px',
                      backgroundColor: currentQuestionIdx === idx ? '#4dadf7' : '#e2e8f0',
                      color: currentQuestionIdx === idx ? 'white' : 'black',
                      border: '1px solid #94a3b8',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '10px',
                      fontWeight: 'bold'
                    }}
                  >
                    Q{idx + 1} ({q.options.length} Options)
                  </button>
                ))}
              </div>
            </div>
            
            <button 
              onClick={() => {
                setDevPanelOpen(false);
                sound.playClick();
              }}
              style={{
                backgroundColor: '#1e293b',
                color: 'white',
                border: 'none',
                padding: '6px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Close Panel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
