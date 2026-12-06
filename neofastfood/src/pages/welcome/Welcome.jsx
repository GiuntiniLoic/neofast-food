import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import './Welcome.css';
import { useOrderMode } from '../../context/useOrderMode';

const LANGUAGES = [
    { code: 'fr', label: 'Français', flag: '/flags/fr.svg' },
    { code: 'en', label: 'English',  flag: '/flags/gb.svg' },
];

export default function Welcome() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const { resetOrder } = useOrderMode();

  /* Every entry point of the welcome page starts from a fresh order */
  const start = (target) => {
    resetOrder();
    navigate(target);
  };

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
  };

  return (
    <main className="welcome">
      {/* Top tagline */}
      <p className="welcome__tagline">{t('tagline')}</p>

      {/* Brand */}
      <div className="welcome__brand">
        <h1 className="welcome__brand-name">{t('brand')}</h1>
        <p className="welcome__brand-sub">{t('brandSub')}</p>
      </div>

      <hr className="welcome__divider" />

      {/* Hero sentence */}
      <p className="welcome__hero">{t('hero')}</p>

      {/* CTA buttons */}
      <div className="welcome__actions">
        <button className="btn btn--primary" onClick={() => start('/menu')}>
          {t('cta')}
        </button>

        <div className="welcome__secondary-actions">
          <button className="btn btn--secondary" onClick={() => start('/scan?mode=qr')}>
            <i className="bi bi-qr-code-scan" aria-hidden="true" />
            {t('scanQr')}
          </button>
          <button className="btn btn--secondary" onClick={() => start('/scan?mode=code')}>
            <i className="bi bi-123" aria-hidden="true" />
            {t('enterCode')}
          </button>
        </div>
      </div>

      <div className="welcome__spacer" />

      {/* Language picker */}
      <section className="welcome__lang" aria-label={t('chooseLanguage')}>
        <p className="welcome__lang-label">{t('chooseLanguage')}</p>
        <div className="welcome__lang-options">
            {LANGUAGES.map(({ code, label, flag }) => (
                <button
                    key={code}
                    className={`lang-btn${i18n.language === code ? ' lang-btn--active' : ''}`}
                    onClick={() => changeLanguage(code)}
                    aria-pressed={i18n.language === code}
                    aria-label={label}>
                    <img
                        className="lang-btn__flag"
                        src={flag}
                        alt=""
                        aria-hidden="true"
                    />
                    <span className="lang-btn__label">{label}</span>
                </button>
            ))}
        </div>
      </section>
    </main>
  );
}
