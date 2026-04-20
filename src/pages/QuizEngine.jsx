import { useState } from 'react';
import { generateJSON, SYSTEM_PROMPTS } from '../services/gemini';
import { trackActivity, recordQuizScore, addTopic } from '../utils/storage';
import { useApp } from '../context/AppContext';
import {
  Brain, Loader2, Play, ChevronRight, CheckCircle2,
  XCircle, RotateCcw, Trophy, Menu, Sparkles, Target
} from 'lucide-react';
import '../styles/quiz.css';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const QUESTION_COUNTS = [5, 10, 15];

export default function QuizEngine() {
  const { refreshStats, setSidebarOpen } = useApp();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Quiz state
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const generateQuiz = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');

    const prompt = `Generate a quiz about "${topic}" with exactly ${numQuestions} multiple-choice questions at ${difficulty} difficulty.

Return ONLY a JSON object in this exact format:
{
  "topic": "${topic}",
  "questions": [
    {
      "question": "The question text",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "correctIndex": 0,
      "explanation": "Why this answer is correct"
    }
  ]
}`;

    try {
      const data = await generateJSON(prompt, SYSTEM_PROMPTS.quiz);
      if (data.questions?.length > 0) {
        setQuestions(data.questions);
        setCurrentQ(0);
        setSelected(null);
        setAnswered(false);
        setScore(0);
        setAnswers([]);
        setFinished(false);
        trackActivity('quiz');
        addTopic(topic);
        refreshStats();
      } else {
        setError('Failed to generate quiz. Please try again.');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSelect = (idx) => {
    if (answered) return;
    setSelected(idx);
  };

  const handleSubmitAnswer = () => {
    if (selected === null) return;
    const correct = questions[currentQ].correctIndex;
    const isCorrect = selected === correct;
    if (isCorrect) setScore(s => s + 1);
    setAnswered(true);
    setAnswers(prev => [...prev, { selected, correct, isCorrect }]);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(q => q + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setFinished(true);
      recordQuizScore(topic, score + (selected === questions[currentQ].correctIndex ? 1 : 0), questions.length, difficulty);
      refreshStats();
    }
  };

  const resetQuiz = () => {
    setQuestions([]);
    setCurrentQ(0);
    setSelected(null);
    setAnswered(false);
    setScore(0);
    setAnswers([]);
    setFinished(false);
  };

  // Results screen
  if (finished) {
    const finalScore = answers.filter(a => a.isCorrect).length;
    const pct = Math.round((finalScore / questions.length) * 100);
    const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '📚';

    return (
      <div className="quiz">
        <div className="quiz__header">
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <h1 className="quiz__header-title"><Brain size={18} /> Quiz Results</h1>
          <div />
        </div>
        <div className="quiz__results animate-scale-in">
          <div className="quiz__results-emoji">{emoji}</div>
          <h2 className="quiz__results-score">{finalScore}/{questions.length}</h2>
          <p className="quiz__results-pct">{pct}% Correct</p>
          <div className="quiz__results-bar">
            <div className="quiz__results-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="quiz__results-msg">
            {pct >= 90 ? 'Outstanding! You really know this topic!' :
             pct >= 70 ? 'Great job! Keep studying to perfect it.' :
             pct >= 50 ? 'Good effort! Review the topics you missed.' :
             'Keep studying — practice makes perfect!'}
          </p>

          {/* Answer review */}
          <div className="quiz__review">
            {questions.map((q, i) => (
              <div key={i} className={`quiz__review-item ${answers[i]?.isCorrect ? 'quiz__review-item--correct' : 'quiz__review-item--wrong'}`}>
                <div className="quiz__review-q">
                  {answers[i]?.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  <span>Q{i + 1}: {q.question}</span>
                </div>
                {!answers[i]?.isCorrect && (
                  <p className="quiz__review-answer">
                    Correct: {q.options[q.correctIndex]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="quiz__results-actions">
            <button className="btn btn-primary" onClick={resetQuiz}>
              <RotateCcw size={16} /> New Quiz
            </button>
            <button className="btn btn-secondary" onClick={() => { resetQuiz(); generateQuiz(); }}>
              <Brain size={16} /> Retry Same Topic
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active quiz
  if (questions.length > 0) {
    const q = questions[currentQ];
    const progress = ((currentQ + (answered ? 1 : 0)) / questions.length) * 100;

    return (
      <div className="quiz">
        <div className="quiz__header">
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <h1 className="quiz__header-title"><Brain size={18} /> {topic}</h1>
          <span className="badge badge-primary">{difficulty}</span>
        </div>

        {/* Progress */}
        <div className="quiz__progress">
          <div className="quiz__progress-bar">
            <div className="quiz__progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="quiz__progress-text">Question {currentQ + 1} of {questions.length}</span>
        </div>

        <div className="quiz__active animate-fade-in-up" key={currentQ}>
          <div className="quiz__question-card">
            <div className="quiz__question-num">Q{currentQ + 1}</div>
            <h2 className="quiz__question-text">{q.question}</h2>
          </div>

          <div className="quiz__options">
            {q.options.map((opt, i) => {
              let cls = 'quiz__option';
              if (answered) {
                if (i === q.correctIndex) cls += ' quiz__option--correct';
                else if (i === selected) cls += ' quiz__option--wrong';
              } else if (i === selected) {
                cls += ' quiz__option--selected';
              }
              return (
                <button key={i} className={cls} onClick={() => handleSelect(i)} disabled={answered}>
                  <span className="quiz__option-letter">{String.fromCharCode(65 + i)}</span>
                  <span className="quiz__option-text">{opt.replace(/^[A-D]\)\s*/, '')}</span>
                  {answered && i === q.correctIndex && <CheckCircle2 size={18} className="quiz__option-icon" />}
                  {answered && i === selected && i !== q.correctIndex && <XCircle size={18} className="quiz__option-icon" />}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="quiz__explanation animate-fade-in-up">
              <Sparkles size={16} />
              <p>{q.explanation}</p>
            </div>
          )}

          <div className="quiz__actions">
            {!answered ? (
              <button className="btn btn-primary btn-lg" onClick={handleSubmitAnswer} disabled={selected === null}>
                <Target size={18} /> Check Answer
              </button>
            ) : (
              <button className="btn btn-accent btn-lg" onClick={handleNext}>
                {currentQ < questions.length - 1 ? (
                  <><ChevronRight size={18} /> Next Question</>
                ) : (
                  <><Trophy size={18} /> See Results</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Setup screen
  return (
    <div className="quiz">
      <div className="quiz__header">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 className="quiz__header-title"><Brain size={18} /> Quiz Engine</h1>
        <div />
      </div>

      <div className="quiz__setup animate-fade-in-up">
        <div className="quiz__setup-icon">
          <Brain size={48} />
        </div>
        <h2 className="quiz__setup-title">Generate a Smart Quiz</h2>
        <p className="quiz__setup-desc">
          Enter any topic and our AI will create a tailored quiz to test your knowledge.
        </p>

        <div className="quiz__form">
          <label className="quiz__label">
            Topic
            <input
              className="input"
              placeholder="e.g., Cell Biology, React Hooks, French Revolution..."
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && generateQuiz()}
            />
          </label>

          <label className="quiz__label">
            Difficulty
            <div className="quiz__toggle-group">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  className={`quiz__toggle ${difficulty === d ? 'quiz__toggle--active' : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </label>

          <label className="quiz__label">
            Questions
            <div className="quiz__toggle-group">
              {QUESTION_COUNTS.map(n => (
                <button
                  key={n}
                  className={`quiz__toggle ${numQuestions === n ? 'quiz__toggle--active' : ''}`}
                  onClick={() => setNumQuestions(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>

          {error && <p className="quiz__error">{error}</p>}

          <button
            className="btn btn-primary btn-lg quiz__generate"
            onClick={generateQuiz}
            disabled={!topic.trim() || loading}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
            {loading ? 'Generating Quiz...' : 'Generate Quiz'}
          </button>
        </div>
      </div>
    </div>
  );
}
