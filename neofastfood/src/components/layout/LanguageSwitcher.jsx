import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './LanguageSwitcher.css';

const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const activeLanguage = i18n.language?.startsWith('en') ? 'en' : 'fr';

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        className="language-switcher__trigger"
        aria-label={t('changeLanguage')}
        onClick={() => setIsOpen(true)}
      >
        {t('currentLanguage')}
      </button>

      {isOpen && (
        <div
          className="language-switcher__overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="language-switcher-title"
          onClick={handleBackdropClick}
        >
          <section className="language-switcher__dialog">
            <button
              type="button"
              className="language-switcher__close"
              aria-label={t('popupClose')}
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
            <h2 id="language-switcher-title" className="language-switcher__title">
              {t('chooseLanguage')}
            </h2>
            <div className="language-switcher__options">
              {LANGUAGES.map(({ code, label, flag }) => (
                <button
                  key={code}
                  type="button"
                  className={`language-switcher__option${activeLanguage === code ? ' language-switcher__option--active' : ''}`}
                  aria-pressed={activeLanguage === code}
                  onClick={() => changeLanguage(code)}
                >
                  <span className="language-switcher__flag" aria-hidden="true">{flag}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
