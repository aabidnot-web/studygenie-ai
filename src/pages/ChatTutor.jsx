import { useState, useRef, useEffect } from 'react';
import { chat, SYSTEM_PROMPTS } from '../services/gemini';
import { trackActivity, addTopic, saveChatHistory, getChatHistory } from '../utils/storage';
import { useApp } from '../context/AppContext';
import ReactMarkdown from 'react-markdown';
import {
  Send, Loader2, Sparkles, Trash2, User, Bot,
  Menu, Copy, Check, RotateCcw
} from 'lucide-react';
import '../styles/chat.css';

const SUGGESTIONS = [
  "Explain photosynthesis like I'm 10",
  "What is the Pythagorean theorem?",
  "How does a neural network learn?",
  "Explain supply and demand in economics",
  "What caused World War I?",
  "How does DNA replication work?",
];

export default function ChatTutor() {
  const { refreshStats, setSidebarOpen } = useApp();
  const [messages, setMessages] = useState(() => getChatHistory());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (messages.length > 0) {
      saveChatHistory(messages);
    }
  }, [messages]);

  const buildHistory = () => {
    // Convert our messages to Gemini format, keeping last 20 turns
    const recent = messages.slice(-20);
    return recent.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));
  };

  const handleSend = async (text = input) => {
    const trimmed = (text || '').trim();
    if (!trimmed || loading) return;

    const userMsg = { id: Date.now(), role: 'user', content: trimmed, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = buildHistory();
      const response = await chat(trimmed, SYSTEM_PROMPTS.tutor, history);
      const aiMsg = { id: Date.now() + 1, role: 'ai', content: response, time: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      trackActivity('chat');
      addTopic(trimmed.split(' ').slice(0, 3).join(' '));
      refreshStats();
    } catch (err) {
      const errMsg = { id: Date.now() + 1, role: 'ai', content: `⚠️ **Error:** ${err.message}`, time: new Date(), isError: true };
      setMessages(prev => [...prev, errMsg]);
    }
    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    if (messages.length && confirm('Clear all chat history?')) {
      setMessages([]);
      saveChatHistory([]);
    }
  };

  const retryLast = () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user');
    if (lastUser) {
      // Remove last AI response
      setMessages(prev => {
        const idx = prev.length - 1;
        if (prev[idx]?.role === 'ai') return prev.slice(0, -1);
        return prev;
      });
      handleSend(lastUser.content);
    }
  };

  return (
    <div className="chat">
      {/* Header */}
      <div className="chat__header">
        <button className="btn btn-ghost btn-icon chat__menu" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>
        <div className="chat__header-info">
          <h1 className="chat__header-title">
            <Sparkles size={18} className="chat__header-icon" />
            AI Tutor
          </h1>
          <span className="chat__header-status">
            {loading ? 'Thinking...' : 'Online · Gemini 3.1 Pro'}
          </span>
        </div>
        <div className="chat__header-actions">
          {messages.length > 0 && (
            <button className="btn btn-ghost btn-icon" onClick={handleClear} title="Clear chat">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="chat__messages">
        {messages.length === 0 ? (
          <div className="chat__empty">
            <div className="chat__empty-icon">
              <Sparkles size={40} />
            </div>
            <h2 className="chat__empty-title">Ask me anything</h2>
            <p className="chat__empty-desc">
              I'm your AI study buddy. Ask me about any topic — math, science, history,
              coding, or anything else you're learning.
            </p>
            <div className="chat__suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  className="chat__suggestion"
                  onClick={() => handleSend(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`chat__msg chat__msg--${msg.role} ${msg.isError ? 'chat__msg--error' : ''} animate-fade-in-up`}
              >
                <div className="chat__msg-avatar">
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className="chat__msg-body">
                  <div className="chat__msg-meta">
                    <span className="chat__msg-name">{msg.role === 'user' ? 'You' : 'StudyGenie'}</span>
                    <span className="chat__msg-time">
                      {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="chat__msg-content">
                    {msg.role === 'ai' ? (
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                  {msg.role === 'ai' && !msg.isError && (
                    <div className="chat__msg-actions">
                      <button
                        className="chat__msg-action"
                        onClick={() => handleCopy(msg.content, msg.id)}
                        title="Copy"
                      >
                        {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                        {copiedId === msg.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat__msg chat__msg--ai chat__msg--loading animate-fade-in">
                <div className="chat__msg-avatar"><Bot size={16} /></div>
                <div className="chat__msg-body">
                  <div className="chat__typing-indicator">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat__input-area">
        <div className="chat__input-wrap">
          <textarea
            ref={inputRef}
            className="chat__input"
            placeholder="Ask anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <button
            className="btn btn-primary chat__send"
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            aria-label="Send message"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
        <p className="chat__disclaimer">
          StudyGenie uses Google Gemini. Responses may not always be accurate — verify important info.
        </p>
      </div>
    </div>
  );
}
