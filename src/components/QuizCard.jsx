import React, { useState, useEffect } from 'react';
import { sound } from '../utils/sound';

export default function QuizCard({ questionData, onAnswer, animateShake }) {
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(null);
  const [wrongGuesses, setWrongGuesses] = useState([]); // Array of option indexes that were wrong

  // Reset local state if question changes
  useEffect(() => {
    setSelectedOptionIdx(null);
    setWrongGuesses([]);
  }, [questionData]);

  const handleOptionClick = (option, idx) => {
    // If correct answer is already selected, ignore further clicks
    const isAlreadyWon = selectedOptionIdx !== null && questionData.options[selectedOptionIdx] === questionData.answer;
    if (isAlreadyWon) return;

    // Play bubble click sound
    sound.playClick();

    const isCorrect = option === questionData.answer;
    setSelectedOptionIdx(idx);

    if (isCorrect) {
      // Play success chime
      sound.playSuccess();
      onAnswer(true);
    } else {
      // Add to wrong guesses list
      setWrongGuesses((prev) => [...prev, idx]);
      // Play wrong buzzer
      sound.playWrong();
      onAnswer(false);
      
      // Reset selectedOptionIdx briefly so they can click other options
      setTimeout(() => {
        setSelectedOptionIdx(null);
      }, 500);
    }
  };

  const { question, options, answer } = questionData;

  return (
    <div className={`game-card ${animateShake ? 'animate-shake' : ''}`}>
      {/* Title / Question */}
      <h3 className="game-title">{question}</h3>

      {/* Options Grid */}
      <div className="quiz-options-list">
        {options.map((option, idx) => {
          const isWrongGuess = wrongGuesses.includes(idx);
          const isSelected = selectedOptionIdx === idx;
          const isCorrectAnswer = option === answer;
          
          let btnClass = "";
          let statusIcon = "";
          
          if (isSelected) {
            if (isCorrectAnswer) {
              btnClass = "correct animate-bounce-success";
              statusIcon = "⭐";
            } else {
              btnClass = "wrong";
              statusIcon = "❌";
            }
          } else if (isWrongGuess) {
            // Already guessed wrong
            btnClass = "wrong opacity-60";
            statusIcon = "❌";
          }

          return (
            <button
              key={idx}
              className={`quiz-option-btn ${btnClass}`}
              onClick={() => handleOptionClick(option, idx)}
              disabled={isWrongGuess && selectedOptionIdx !== idx}
              style={{
                borderColor: isSelected 
                  ? (isCorrectAnswer ? '#15803d' : '#b91c1c') 
                  : (isWrongGuess ? '#ef4444' : '#1e293b')
              }}
            >
              <span>{option}</span>
              <span>{statusIcon}</span>
            </button>
          );
        })}
      </div>
      
      <div style={{ textAlign: 'center', fontSize: '12px', color: '#94a3b8', marginTop: '5px' }}>
        Tap the correct answer to help Pip find his gear!
      </div>
    </div>
  );
}
