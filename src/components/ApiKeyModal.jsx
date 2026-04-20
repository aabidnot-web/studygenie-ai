import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { setApiKey, validateApiKey } from '../services/gemini';
import { Key, ExternalLink, Loader2, CheckCircle2, XCircle, Sparkles, Shield } from 'lucide-react';
import '../styles/modal.css';

export default function ApiKeyModal({ onComplete }) {
  const { setApiKeySet } = useApp();
  const [key, setKey] = useState('');
  const [status, setStatus] = useState('idle'); // idle, validating, valid, invalid
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) return;

    setStatus('validating');
    setError('');

    const isValid = await validateApiKey(trimmed);
    if (isValid) {
      setStatus('valid');
      setApiKey(trimmed);
      setTimeout(() => {
        setApiKeySet(true);
        onComplete?.();
      }, 800);
    } else {
      setStatus('invalid');
      setError('Invalid API key. Please check and try again.');
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="API Key Setup">
      <div className="modal animate-scale-in">
        {/* Header */}
        <div className="modal__header">
          <div className="modal__icon-wrap">
            <Key size={24} />
          </div>
          <h2 className="modal__title">Connect to Google Gemini</h2>
          <p className="modal__subtitle">
            Enter your free Google AI API key to power StudyGenie's intelligence
          </p>
        </div>

        {/* Steps */}
        <div className="modal__steps">
          <div className="modal__step">
            <span className="modal__step-num">1</span>
            <span>Visit <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">
              Google AI Studio <ExternalLink size={12} />
            </a></span>
          </div>
          <div className="modal__step">
            <span className="modal__step-num">2</span>
            <span>Click "Create API Key" (it's free)</span>
          </div>
          <div className="modal__step">
            <span className="modal__step-num">3</span>
            <span>Paste the key below</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="modal__form">
          <div className="modal__input-wrap">
            <input
              type="password"
              className={`input modal__input ${status === 'invalid' ? 'modal__input--error' : ''} ${status === 'valid' ? 'modal__input--success' : ''}`}
              placeholder="AIzaSy..."
              value={key}
              onChange={e => { setKey(e.target.value); setStatus('idle'); setError(''); }}
              autoFocus
              disabled={status === 'validating' || status === 'valid'}
            />
            {status === 'valid' && <CheckCircle2 size={20} className="modal__input-status modal__input-status--success" />}
            {status === 'invalid' && <XCircle size={20} className="modal__input-status modal__input-status--error" />}
          </div>

          {error && <p className="modal__error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary btn-lg modal__submit"
            disabled={!key.trim() || status === 'validating' || status === 'valid'}
          >
            {status === 'validating' && <Loader2 size={18} className="animate-spin" />}
            {status === 'valid' && <CheckCircle2 size={18} />}
            {status === 'idle' && <Sparkles size={18} />}
            {status === 'invalid' && <Key size={18} />}
            {status === 'validating' ? 'Validating...' :
             status === 'valid' ? 'Connected!' :
             'Connect & Start Learning'}
          </button>
        </form>

        {/* Security note */}
        <div className="modal__security">
          <Shield size={14} />
          <span>Your key is stored locally in your browser. It's never sent to our servers.</span>
        </div>
      </div>
    </div>
  );
}
