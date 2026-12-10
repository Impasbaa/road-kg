import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONTACT, hasContact } from '../data/contact';
import { answer, type AssistantAction, type AssistantReply } from '../lib/assistant';

interface Props {
  /** the right-hand panel is open: move the buttons left of it on wide screens */
  shifted: boolean;
  onPickPlace: (id: string) => void;
  onOpenTours: (tourId: string | null) => void;
}

type Msg = { from: 'me' | 'bot'; reply: AssistantReply };

const CHIPS = ['when', 'tours', 'stamp', 'locked', 'discount', 'rules'] as const;

function ChatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" fill="currentColor" />
      <circle cx="9" cy="9.5" r="1.2" fill="#111a2c" />
      <circle cx="12" cy="9.5" r="1.2" fill="#111a2c" />
      <circle cx="15" cy="9.5" r="1.2" fill="#111a2c" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.6 3.5 9 3l1.8 4.4-2.2 1.5a11 11 0 0 0 6.5 6.5l1.5-2.2L21 15l-.5 2.4A3 3 0 0 1 17.6 20 14.6 14.6 0 0 1 4 6.4a3 3 0 0 1 2.6-2.9z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Bottom-right: the assistant (answers from the site's data) and the team's contact channels. */
export function FloatingHelp({ shifted, onPickPlace, onOpenTours }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const [open, setOpen] = useState<'chat' | 'contact' | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, open]);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    setMsgs((m) => [...m, { from: 'me', reply: { text: question } }, { from: 'bot', reply: answer(question, t, lang) }]);
    setText('');
  };

  const act = (a: AssistantAction) => {
    if (a.kind === 'link') return window.open(a.url, '_blank', 'noopener');
    setOpen(null);
    if (a.kind === 'place') onPickPlace(a.id);
    else onOpenTours(a.id);
  };

  const wa = CONTACT.whatsapp && `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t('contact.waText'))}`;

  return (
    <div className={`fab-stack ${shifted ? 'is-shifted' : ''} ${open ? 'is-open' : ''}`}>
      {open === 'chat' && (
        <section className="chat" aria-label={t('assistant.title')}>
          <header className="chat__head">
            <div>
              <strong>{t('assistant.title')}</strong>
              <small>{t('assistant.subtitle')}</small>
            </div>
            <button className="icon-btn" onClick={() => setOpen(null)} aria-label={t('place.close')}>
              ✕
            </button>
          </header>
          <div className="chat__log" ref={logRef}>
            <div className="chat__msg chat__msg--bot">{t('assistant.hello')}</div>
            {msgs.map((m, i) => (
              <div key={i} className={`chat__msg chat__msg--${m.from}`}>
                {m.reply.text}
                {m.reply.actions && (
                  <div className="chat__actions">
                    {m.reply.actions.map((a, j) => (
                      <button key={j} className="chip" onClick={() => act(a)}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="chat__chips">
              {CHIPS.map((c) => (
                <button key={c} className="chip" onClick={() => ask(t(`assistant.chip.${c}`))}>
                  {t(`assistant.chip.${c}`)}
                </button>
              ))}
            </div>
          </div>
          <form
            className="chat__form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('assistant.placeholder')} aria-label={t('assistant.placeholder')} />
            <button className="btn btn--primary" type="submit" disabled={!text.trim()}>
              {t('assistant.send')}
            </button>
          </form>
        </section>
      )}

      {open === 'contact' && (
        <section className="contact-card" aria-label={t('contact.title')}>
          <strong>{t('contact.title')}</strong>
          <p className="muted">{t('contact.hint')}</p>
          {wa && (
            <a className="contact-card__row contact-card__row--wa" href={wa} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          )}
          {CONTACT.instagram && (
            <a className="contact-card__row" href={`https://instagram.com/${CONTACT.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer">
              Instagram · @{CONTACT.instagram.replace(/^@/, '')}
            </a>
          )}
          {CONTACT.email && (
            <a className="contact-card__row" href={`mailto:${CONTACT.email}`}>
              {t('contact.email')} · {CONTACT.email}
            </a>
          )}
        </section>
      )}

      {hasContact() && (
        <button
          className={`fab fab--contact ${open === 'contact' ? 'is-on' : ''}`}
          onClick={() => setOpen(open === 'contact' ? null : 'contact')}
          aria-label={t('contact.title')}
          title={t('contact.title')}
        >
          <PhoneIcon />
        </button>
      )}
      <button
        className={`fab fab--chat ${open === 'chat' ? 'is-on' : ''}`}
        onClick={() => setOpen(open === 'chat' ? null : 'chat')}
        aria-label={t('assistant.title')}
        title={t('assistant.title')}
      >
        <ChatIcon />
      </button>
    </div>
  );
}
