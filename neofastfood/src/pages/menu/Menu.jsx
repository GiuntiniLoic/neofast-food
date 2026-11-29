import { useTranslation } from 'react-i18next';
import './Menu.css';

export default function Welcome() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
  };

  return (
    <main className="menu">
      <div className="menu__brand">
        <p className="menu__brand-name">{t('brand')}</p>
        <p className="menu__brand-sub">{t('brandSub')}</p>
      </div>

      <div className="menu__intro">
        <p className="menu__intro-invite">{t('invite')}</p>
        <p className="menu__intro-details">{t('details')}</p>
      </div>
      
    </main>
  )
}