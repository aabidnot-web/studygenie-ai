import { useState } from 'react';
import { generateJSON, SYSTEM_PROMPTS } from '../services/gemini';
import { trackActivity } from '../utils/storage';
import { useApp } from '../context/AppContext';
import {
  CalendarDays, Loader2, Sparkles, Menu, Plus, X,
  Clock, BookOpen, RotateCcw, Download
} from 'lucide-react';
import '../styles/planner.css';

export default function StudyPlanner() {
  const { refreshStats, setSidebarOpen } = useApp();
  const [subjects, setSubjects] = useState([{ name: '', priority: 'Medium' }]);
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [days, setDays] = useState(7);
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null);

  const addSubject = () => {
    setSubjects([...subjects, { name: '', priority: 'Medium' }]);
  };

  const removeSubject = (i) => {
    setSubjects(subjects.filter((_, idx) => idx !== i));
  };

  const updateSubject = (i, field, value) => {
    const updated = [...subjects];
    updated[i][field] = value;
    setSubjects(updated);
  };

  const generatePlan = async () => {
    const validSubjects = subjects.filter(s => s.name.trim());
    if (validSubjects.length === 0) return;

    setLoading(true);
    setError('');

    const subjectList = validSubjects.map(s => `${s.name} (Priority: ${s.priority})`).join(', ');

    const prompt = `Create a ${days}-day study plan for these subjects: ${subjectList}.
Available study time: ${hoursPerDay} hours per day.
${goal ? `Goal: ${goal}` : ''}

Return ONLY a JSON object in this exact format:
{
  "title": "Study Plan Title",
  "summary": "Brief plan overview",
  "schedule": [
    {
      "day": 1,
      "dayName": "Day 1",
      "blocks": [
        {
          "time": "9:00 AM - 9:50 AM",
          "subject": "Subject Name",
          "activity": "What to study",
          "type": "study"
        },
        {
          "time": "9:50 AM - 10:00 AM",
          "subject": "Break",
          "activity": "Rest and recharge",
          "type": "break"
        }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3"]
}`;

    try {
      const data = await generateJSON(prompt, SYSTEM_PROMPTS.planner);
      if (data.schedule?.length > 0) {
        setPlan(data);
        trackActivity('plan');
        refreshStats();
      } else {
        setError('Failed to generate plan. Try again.');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // Plan view
  if (plan) {
    return (
      <div className="planner">
        <div className="planner__header">
          <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <h1 className="planner__header-title"><CalendarDays size={18} /> {plan.title}</h1>
          <button className="btn btn-ghost btn-icon" onClick={() => setPlan(null)} title="New plan">
            <RotateCcw size={16} />
          </button>
        </div>

        <div className="planner__plan animate-fade-in-up">
          <p className="planner__summary">{plan.summary}</p>

          <div className="planner__schedule">
            {plan.schedule.map((day) => (
              <div key={day.day} className="planner__day glass-card">
                <h3 className="planner__day-title">{day.dayName}</h3>
                <div className="planner__blocks">
                  {day.blocks.map((block, i) => (
                    <div key={i} className={`planner__block planner__block--${block.type}`}>
                      <div className="planner__block-time">
                        <Clock size={13} />
                        {block.time}
                      </div>
                      <div className="planner__block-info">
                        <span className="planner__block-subject">{block.subject}</span>
                        <span className="planner__block-activity">{block.activity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {plan.tips?.length > 0 && (
            <div className="planner__tips glass-card">
              <h3><Sparkles size={16} /> Study Tips</h3>
              <ul>
                {plan.tips.map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Setup
  return (
    <div className="planner">
      <div className="planner__header">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 className="planner__header-title"><CalendarDays size={18} /> Study Planner</h1>
        <div />
      </div>

      <div className="planner__setup animate-fade-in-up">
        <div className="planner__setup-icon">
          <CalendarDays size={48} />
        </div>
        <h2 className="planner__setup-title">Create Your Study Plan</h2>
        <p className="planner__setup-desc">
          Tell us what you're studying, and our AI will create a personalized schedule with
          built-in breaks and optimal subject spacing.
        </p>

        <div className="planner__form">
          {/* Subjects */}
          <div className="planner__subjects">
            <label className="planner__form-label">Subjects</label>
            {subjects.map((s, i) => (
              <div key={i} className="planner__subject-row">
                <input
                  className="input"
                  placeholder="Subject name"
                  value={s.name}
                  onChange={e => updateSubject(i, 'name', e.target.value)}
                />
                <select
                  className="input planner__priority"
                  value={s.priority}
                  onChange={e => updateSubject(i, 'priority', e.target.value)}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
                {subjects.length > 1 && (
                  <button className="btn btn-ghost btn-icon" onClick={() => removeSubject(i)}>
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={addSubject}>
              <Plus size={14} /> Add Subject
            </button>
          </div>

          {/* Hours per day */}
          <label className="planner__form-label">
            Hours per day: <strong>{hoursPerDay}</strong>
            <input
              type="range"
              min="1"
              max="12"
              value={hoursPerDay}
              onChange={e => setHoursPerDay(Number(e.target.value))}
              className="planner__range"
            />
          </label>

          {/* Days */}
          <label className="planner__form-label">
            Duration
            <div className="quiz__toggle-group">
              {[3, 5, 7, 14, 30].map(d => (
                <button
                  key={d}
                  className={`quiz__toggle ${days === d ? 'quiz__toggle--active' : ''}`}
                  onClick={() => setDays(d)}
                >
                  {d} days
                </button>
              ))}
            </div>
          </label>

          {/* Goal */}
          <label className="planner__form-label">
            Goal (optional)
            <input
              className="input"
              placeholder="e.g., Prepare for final exams, Learn React basics..."
              value={goal}
              onChange={e => setGoal(e.target.value)}
            />
          </label>

          {error && <p className="quiz__error">{error}</p>}

          <button
            className="btn btn-primary btn-lg planner__generate"
            onClick={generatePlan}
            disabled={!subjects.some(s => s.name.trim()) || loading}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            {loading ? 'Creating Plan...' : 'Generate Study Plan'}
          </button>
        </div>
      </div>
    </div>
  );
}
