import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PLACES, tl } from '../data/places';
import { FRIEND_DISCOUNT } from '../data/tours';
import { badgesFor, hasFriendDiscount, inviteUrl, usePassport } from '../lib/passport';
import { renderStoryCard } from '../lib/storyCard';

const pct = FRIEND_DISCOUNT * 100;

/** Can this browser hand an image to the phone's share sheet (Instagram, WhatsApp, …)? */
function canShareFiles() {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

/** The passport as a story image: share it from a phone, or download it on a computer. */
export function ShareCard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const [img, setImg] = useState<{ url: string; file: File } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const shareable = useMemo(canShareFiles, []);
  const link = inviteUrl(pass.inviteCode);

  useEffect(() => () => {
    if (img) URL.revokeObjectURL(img.url);
  }, [img]);

  const make = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const blob = await renderStoryCard({
        tagline: t('app.tagline'),
        title: t('share.cardTitle'),
        count: Object.keys(pass.stamps).length,
        total: PLACES.length,
        stampsLabel: t('share.stampsLabel'),
        places: PLACES.map((p) => ({ name: tl(p.name, lang), stamped: Boolean(pass.stamps[p.id]), double: pass.stamps[p.id]?.double })),
        badges: badgesFor(pass).filter((b) => b.earned).map((b) => t(`badges.${b.id}.name`)),
        noBadges: t('share.noBadges'),
        inviteLine: t('share.inviteLine', { code: pass.inviteCode, pct }),
        url: link.replace(/^https?:\/\//, ''),
      });
      setImg({ url: URL.createObjectURL(blob), file: new File([blob], 'road-passport.png', { type: 'image/png' }) });
    } catch {
      setMsg(t('share.error'));
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!img) return;
    const a = document.createElement('a');
    a.href = img.url;
    a.download = 'road-passport.png';
    a.click();
  };

  const share = async () => {
    if (!img) return;
    try {
      await navigator.share({ files: [img.file], title: 'Road', text: t('share.text', { url: link }) });
    } catch {
      /* closed the share sheet */
    }
  };

  return (
    <div className="share">
      <p className="muted">{t('share.hint')}</p>
      {!img ? (
        <button className="btn btn--passport" onClick={make} disabled={busy}>
          {busy ? t('share.making') : t('share.make')}
        </button>
      ) : (
        <div className="share__ready">
          <img className="share__preview" src={img.url} alt={t('share.cardTitle')} />
          <div className="share__actions">
            {shareable && (
              <button className="btn btn--passport" onClick={share}>
                {t('share.share')}
              </button>
            )}
            <button className="btn" onClick={download}>
              {t('share.download')}
            </button>
            <button className="btn btn--text" onClick={() => setImg(null)}>
              {t('share.again')}
            </button>
          </div>
        </div>
      )}
      {msg && <p className="modal__msg">{msg}</p>}
    </div>
  );
}

/** Personal invite link: the friend gets extra off their first tour. */
export function InviteBox() {
  const { t } = useTranslation();
  const pass = usePassport();
  const [copied, setCopied] = useState(false);
  const link = inviteUrl(pass.inviteCode);

  const send = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Road', text: t('invite.shareText', { pct }), url: link });
        return;
      } catch {
        /* fall back to copying */
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the link is on screen */
    }
  };

  return (
    <div className="invite">
      <p className="muted">{t('invite.hint', { pct })}</p>
      <div className="invite__row">
        <code className="invite__code">{pass.inviteCode}</code>
        <button className="btn" onClick={send}>
          {copied ? t('invite.copied') : t('invite.share')}
        </button>
      </div>
      {hasFriendDiscount(pass) && <p className="invite__mine">{t('invite.yours', { pct })}</p>}
    </div>
  );
}
