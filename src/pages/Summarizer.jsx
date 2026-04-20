import { useState } from 'react';
import { chat, SYSTEM_PROMPTS } from '../services/gemini';
import { trackActivity } from '../utils/storage';
import { useApp } from '../context/AppContext';
import ReactMarkdown from 'react-markdown';
import {
  FileText, Loader2, Sparkles, Menu, Copy, Check,
  ClipboardPaste, RotateCcw
} from 'lucide-react';
import '../styles/summarizer.css';

export default function Summarizer() {
  const { refreshStats, setSidebarOpen } = useApp();
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setSummary('');

    const prompt = `Summarize and structure the following notes/text. Provide:
1. A brief overview (2-3 sentences)
2. Key concepts with explanations
3. Important facts/data points
4. Key takeaways (bullet points)
5. Suggested study questions

Here's the text to summarize:

${text}`;

    try {
      const result = await chat(prompt, SYSTEM_PROMPTS.summarizer);
      setSummary(result);
      trackActivity('summary');
      refreshStats();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText(clip);
    } catch {
      // Fallback - user will type/paste manually
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setText('');
    setSummary('');
    setError('');
  };

  return (
    <div className="summ">
      <div className="summ__header">
        <button className="btn btn-ghost btn-icon" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 className="summ__header-title"><FileText size={18} /> Smart Summarizer</h1>
        <div />
      </div>

      <div className="summ__content">
        {/* Input panel */}
        <div className="summ__panel summ__panel--input animate-fade-in-up">
          <div className="summ__panel-header">
            <h2 className="summ__panel-title">Paste Your Notes</h2>
            <button className="btn btn-ghost btn-sm" onClick={handlePaste}>
              <ClipboardPaste size={14} /> Paste
            </button>
          </div>
          <textarea
            className="input textarea summ__textarea"
            placeholder="Paste your notes, textbook content, lecture text, or any study material here..."
            value={text}
            onChange={e => setText(e.target.value)}
            rows={12}
          />
          <div className="summ__input-footer">
            <span className="summ__char-count">{text.length} characters</span>
            <div className="summ__input-actions">
              {text && <button className="btn btn-ghost btn-sm" onClick={handleReset}><RotateCcw size={14} /> Clear</button>}
              <button
                className="btn btn-primary"
                onClick={handleSummarize}
                disabled={!text.trim() || loading}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {loading ? 'Summarizing...' : 'Summarize'}
              </button>
            </div>
          </div>
        </div>

        {/* Output panel */}
        {(summary || loading || error) && (
          <div className="summ__panel summ__panel--output animate-fade-in-up">
            <div className="summ__panel-header">
              <h2 className="summ__panel-title">
                <Sparkles size={16} /> AI Summary
              </h2>
              {summary && (
                <button className="btn btn-ghost btn-sm" onClick={handleCopy}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            <div className="summ__output">
              {loading ? (
                <div className="summ__loading">
                  <Loader2 size={24} className="animate-spin" />
                  <p>Analyzing and structuring your notes...</p>
                </div>
              ) : error ? (
                <div className="summ__error">
                  <p>⚠️ {error}</p>
                  <button className="btn btn-secondary btn-sm" onClick={handleSummarize}>Retry</button>
                </div>
              ) : (
                <div className="summ__markdown">
                  <ReactMarkdown>{summary}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
