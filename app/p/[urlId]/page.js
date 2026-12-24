'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';

export default function PassportPage() {
  const { urlId } = useParams();
  const [step, setStep] = useState('code'); // 'code' | 'loading' | 'passport'
  const [inputCode, setInputCode] = useState('');
  const [passport, setPassport] = useState(null);
  const [error, setError] = useState('');
  const [aiHistory, setAiHistory] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('files'); // 'files' | 'info' | 'ai'
  const aiEndRef = useRef(null);

  useEffect(() => {
    aiEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiHistory]);

  useEffect(() => {
    if (step === 'passport' && passport) {
      fetch('/api/passports/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: passport.code, userAgent: navigator.userAgent }),
      }).catch(() => {});
    }
  }, [step, passport]);

  const verify = async () => {
    const enteredCode = inputCode.trim().toUpperCase();
    if (!enteredCode) return;

    if (!/^SP-\d{4}-[A-Z0-9]{4}$/.test(enteredCode)) {
      setError('კოდი SP-XXXX-XXXX ფორმატში უნდა იყოს (მაგ: SP-2026-A7X9)');
      return;
    }

    setStep('loading');
    setError('');

    try {
      const res = await fetch(
        `/api/passports/verify?urlId=${encodeURIComponent(urlId)}&code=${encodeURIComponent(enteredCode)}`
      );
      const data = await res.json();

      if (!res.ok || !data.passport) {
        setError(data.error || 'კოდი არასწორია');
        setStep('code');
        return;
      }
      setPassport(data.passport);
      setStep('passport');
    } catch {
      setError('კავშირი ვერ დამყარდა — სცადეთ ხელახლა');
      setStep('code');
    }
  };

  const openFile = async (file) => {
    const res = await fetch(`/api/passports/file?path=${encodeURIComponent(file.path)}&code=${passport.code}`);
    const data = await res.json();
    if (data.url) window.open(data.url, '_blank');
  };

  const askAI = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const q = aiInput.trim();
    setAiInput('');
    setAiLoading(true);
    const newHistory = [...aiHistory, { role: 'user', content: q }];
    setAiHistory(newHistory);

    try {
      const res = await fetch('/api/passports/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: passport.code, question: q, history: aiHistory }),
      });
      const data = await res.json();
      setAiHistory([...newHistory, { role: 'assistant', content: data.answer || data.error || 'შეცდომა მოხდა' }]);
    } catch {
      setAiHistory([...newHistory, { role: 'assistant', content: 'შეცდომა მოხდა — სცადეთ ხელახლა' }]);
    }
    setAiLoading(false);
  };

  if (step === 'code' || step === 'loading') return (
    <div style={{
      minHeight: '100vh', background: '#F5F2EA',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Noto Sans Georgian', system-ui, sans-serif", padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <img
            src="/brand/logo-navy.png"
            alt="SmartPro" style={{ height: 36, marginBottom: 10 }}
            onError={e => e.target.style.display = 'none'}
          />
          <div style={{ color: '#9A7230', fontSize: 11, letterSpacing: '.15em',
            textTransform: 'uppercase', fontWeight: 700 }}>
            Project Passport
          </div>
        </div>

        <div style={{
          background: '#FFFFFF', border: '1px solid rgba(7,26,43,0.14)',
          borderRadius: 16, padding: 28,
        }}>
          <div style={{ color: '#071A2B', fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
            🔐 ავტორიზაცია
          </div>
          <div style={{ color: '#4A5868', fontSize: 13, marginBottom: 22, lineHeight: 1.6 }}>
            სტიკერზე მოცემული კოდი შეიყვანეთ<br/>
            <span style={{ color: '#6B7785', fontSize: 11 }}>
              (მაგ: SP-2026-A7X9)
            </span>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 8, padding: '10px 14px', marginBottom: 16,
              color: '#C0392B', fontSize: 13,
            }}>
              ❌ {error}
            </div>
          )}

          <input
            value={inputCode}
            onChange={e => setInputCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && verify()}
            placeholder="SP-2026-XXXX"
            autoFocus
            disabled={step === 'loading'}
            style={{
              width: '100%', boxSizing: 'border-box',
              background: '#F5F2EA', border: '1.5px solid rgba(7,26,43,0.14)',
              borderRadius: 10, padding: '14px 16px',
              color: '#071A2B', fontSize: 20, fontFamily: 'monospace',
              letterSpacing: '.12em', textAlign: 'center',
              outline: 'none', marginBottom: 12, transition: 'border-color .2s',
            }}
            onFocus={e => e.target.style.borderColor = '#9A7230'}
            onBlur={e => e.target.style.borderColor = 'rgba(7,26,43,0.14)'}
          />

          <button onClick={verify} disabled={step === 'loading' || !inputCode.trim()}
            style={{
              width: '100%', padding: '14px',
              background: step === 'loading' ? 'rgba(7,26,43,0.14)' : '#C99A4A',
              border: 'none', borderRadius: 10,
              color: '#071A2B', fontWeight: 700, fontSize: 15,
              cursor: step === 'loading' ? 'wait' : 'pointer',
              transition: 'all .2s',
            }}>
            {step === 'loading' ? '⏳ მოწმდება...' : 'გახსნა →'}
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 18,
          color: '#7A8592', fontSize: 11, lineHeight: 1.8 }}>
          SmartPro Georgia · smartpro.ge
        </div>
      </div>
    </div>
  );

  if (step === 'passport' && passport) {
    const TABS = [
      { key: 'files', label: `📁 ფაილები (${(passport.files || []).length})` },
      { key: 'info', label: '📋 პროექტი' },
      { key: 'ai', label: '🤖 AI ასისტენტი' },
    ];

    return (
      <div style={{ minHeight: '100vh', background: '#F5F2EA',
        fontFamily: "'Noto Sans Georgian', system-ui, sans-serif", color: '#071A2B' }}>

        <div style={{
          background: '#FFFFFF', borderBottom: '1px solid rgba(7,26,43,0.14)',
          padding: '14px 20px',
        }}>
          <div style={{ maxWidth: 680, margin: '0 auto',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/brand/logo-navy.png"
                alt="SmartPro" style={{ height: 26 }}
                onError={e => e.target.style.display = 'none'}
              />
              <div>
                <div style={{ fontSize: 10, color: '#9A7230', fontWeight: 700,
                  letterSpacing: '.1em', textTransform: 'uppercase' }}>
                  Project Passport
                </div>
                <div style={{ fontSize: 12, color: '#6B7785', fontFamily: 'monospace' }}>
                  {passport.code}
                </div>
              </div>
            </div>
            <div style={{
              background: 'rgba(201,154,74,0.16)', border: '1px solid rgba(201,154,74,0.40)',
              borderRadius: 20, padding: '3px 12px',
              fontSize: 11, color: '#9A7230', fontWeight: 700,
            }}>
              ✓ დამოწმებული
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 680, margin: '0 auto', padding: '18px 16px' }}>

          <div style={{
            background: '#FFFFFF', border: '1px solid rgba(7,26,43,0.14)',
            borderRadius: 12, padding: '18px 20px', marginBottom: 14,
          }}>
            <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 5 }}>
              {passport.title}
            </div>
            {passport.description && (
              <div style={{ fontSize: 13, color: '#4A5868', lineHeight: 1.6 }}>
                {passport.description}
              </div>
            )}
            <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
              {passport.completedDate && (
                <span style={{ fontSize: 12, color: '#6B7785' }}>📅 {passport.completedDate}</span>
              )}
              {passport.projectType && (
                <span style={{ fontSize: 12, color: '#6B7785' }}>🔧 {passport.projectType}</span>
              )}
              <span style={{ fontSize: 12, color: '#6B7785' }}>👷 SmartPro Georgia</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 4, marginBottom: 14,
            background: '#FFFFFF', borderRadius: 10, padding: 4,
            border: '1px solid rgba(7,26,43,0.14)' }}>
            {TABS.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                flex: 1, padding: '9px 6px', border: 'none', borderRadius: 7,
                fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
                background: activeTab === tab.key ? 'rgba(201,154,74,0.16)' : 'transparent',
                color: activeTab === tab.key ? '#9A7230' : '#4A5868',
                borderBottom: activeTab === tab.key ? '2px solid #9A7230' : '2px solid transparent',
                transition: 'all .15s',
              }}>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'files' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {!(passport.files || []).length ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#6B7785' }}>
                  ფაილები ჯერ არ დამატებულა
                </div>
              ) : passport.files.map(file => (
                <div key={file.id || file.path} onClick={() => openFile(file)} style={{
                  background: '#FFFFFF', border: '1px solid rgba(7,26,43,0.14)', borderRadius: 10,
                  padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
                  cursor: 'pointer', transition: 'border-color .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,154,74,0.55)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(7,26,43,0.14)'}>
                  <span style={{ fontSize: 22 }}>
                    {file.type?.includes('pdf') ? '📄' :
                     file.type?.includes('image') ? '🖼️' :
                     file.name?.match(/\.(dwg|dxf)/i) ? '📐' : '📁'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap',
                      overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {file.name}
                    </div>
                    {file.size && (
                      <div style={{ fontSize: 11, color: '#6B7785', marginTop: 2 }}>
                        {file.size < 1024*1024
                          ? `${(file.size/1024).toFixed(1)} KB`
                          : `${(file.size/(1024*1024)).toFixed(1)} MB`}
                      </div>
                    )}
                  </div>
                  <span style={{ color: '#9A7230', fontSize: 18, flexShrink: 0 }}>↓</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'info' && (
            <div style={{ background: '#FFFFFF', border: '1px solid rgba(7,26,43,0.14)',
              borderRadius: 12, padding: 20 }}>
              {[
                { label: 'პასპორტის კოდი', value: passport.code, mono: true },
                { label: 'დასახელება', value: passport.title },
                { label: 'ტიპი', value: passport.projectType },
                { label: 'შესრულებულია', value: passport.completedDate },
                { label: 'სტანდარტები', value: passport.standards },
                { label: 'ინსტრუქციები', value: passport.instructions },
                { label: 'შემსრულებელი', value: 'SmartPro Georgia' },
                { label: 'კონტაქტი', value: '+995 505 55 65 65' },
                { label: 'მისამართი', value: 'თბილისი, აკაკი წერეთლის 56' },
                { label: 'ელ.ფოსტა', value: 'giorgi.j@smartpro.ge' },
              ].filter(r => r.value).map((row, i, arr) => (
                <div key={row.label} style={{
                  display: 'flex', padding: '10px 0',
                  borderBottom: i < arr.length - 1 ? '1px solid rgba(7,26,43,0.1)' : 'none',
                }}>
                  <div style={{ width: 130, fontSize: 12, color: '#6B7785', flexShrink: 0 }}>
                    {row.label}
                  </div>
                  <div style={{
                    fontSize: 13, color: '#1E2F40',
                    fontFamily: row.mono ? 'monospace' : 'inherit',
                    fontWeight: row.mono ? 700 : 400,
                  }}>
                    {row.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'ai' && (
            <div style={{ background: '#FFFFFF', border: '1px solid rgba(7,26,43,0.14)',
              borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '13px 18px', borderBottom: '1px solid rgba(7,26,43,0.14)',
                background: 'rgba(201,154,74,0.08)' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#9A7230' }}>
                  🤖 SmartPro AI ასისტენტი
                </div>
                <div style={{ fontSize: 11, color: '#6B7785', marginTop: 2 }}>
                  კითხვა ამ პროექტთან დაკავშირებით
                </div>
              </div>

              <div style={{ minHeight: 200, maxHeight: 360, overflowY: 'auto', padding: 16 }}>
                {aiHistory.length === 0 && (
                  <div style={{ textAlign: 'center', color: '#7A8592', padding: '24px 0' }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>💬</div>
                    <div style={{ fontSize: 13, lineHeight: 1.7 }}>
                      "ძირითადი ავტომატი სად არის?"<br />
                      "ელ. ფარის ამპერაჟი რამდენია?"<br />
                      "ნახაზი როგორ წავიკითხო?"
                    </div>
                  </div>
                )}
                {aiHistory.map((msg, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    marginBottom: 10,
                  }}>
                    <div style={{
                      maxWidth: '82%',
                      background: msg.role === 'user'
                        ? 'rgba(201,154,74,0.19)' : '#F2EDE2',
                      border: `1px solid ${msg.role === 'user' ? 'rgba(201,154,74,0.40)' : 'rgba(7,26,43,0.14)'}`,
                      borderRadius: msg.role === 'user'
                        ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      padding: '10px 14px', fontSize: 13, lineHeight: 1.6,
                      color: msg.role === 'user' ? '#1E2F40' : '#1E2F40',
                    }}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ display: 'flex', gap: 5, padding: '6px 0' }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 7, height: 7, borderRadius: '50%', background: '#9A7230',
                        animation: `dot ${0.9 + i * 0.15}s ${i * 0.15}s ease-in-out infinite alternate`,
                      }} />
                    ))}
                  </div>
                )}
                <div ref={aiEndRef} />
              </div>

              <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(7,26,43,0.14)',
                display: 'flex', gap: 8 }}>
                <input value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && askAI()}
                  placeholder="კითხვა..." disabled={aiLoading}
                  style={{
                    flex: 1, background: '#F5F2EA', border: '1px solid rgba(7,26,43,0.14)',
                    borderRadius: 8, padding: '10px 14px', color: '#071A2B',
                    fontSize: 13, outline: 'none',
                  }} />
                <button onClick={askAI} disabled={aiLoading || !aiInput.trim()} style={{
                  padding: '10px 16px', border: 'none', borderRadius: 8,
                  background: aiLoading ? 'rgba(7,26,43,0.14)' : '#C99A4A',
                  color: '#071A2B', fontWeight: 700, cursor: 'pointer', fontSize: 15,
                }}>→</button>
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 22,
            color: '#7A8592', fontSize: 11, lineHeight: 1.8 }}>
            SmartPro Georgia · smartpro.ge · +995 505 55 65 65
          </div>
        </div>

        <style>{`
          @keyframes dot {
            from { opacity: .3; transform: translateY(0); }
            to   { opacity: 1;  transform: translateY(-4px); }
          }
        `}</style>
      </div>
    );
  }

  return null;
}
