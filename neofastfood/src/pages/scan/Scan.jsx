import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { useCart } from '../../context/useCart';
import { useOrderMode } from '../../context/useOrderMode';
import { loadCatalog } from '../../data/loadCatalog';
import { INITIAL_PROFILES, EXTRA_PROFILES } from '../../data/mockProfiles';
import { countByOwner } from '../../utils/cartLine';
import { formatPrice } from '../../utils/formatPrice';
import { useDragScroll } from '../../hooks/useDragScroll';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import './Scan.css';

export default function Scan() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lines, totalCount, totalCents } = useCart();
  const { profiles, addProfiles } = useOrderMode();
  const { ref, handlers } = useDragScroll();
  const [items, setItems] = useState([]);

  /* 'qr' (default) or 'code', kept in the URL: /scan?mode=code */
  const mode = searchParams.get('mode') === 'code' ? 'code' : 'qr';
  const isQr = mode === 'qr';

  const toggleMode = () =>
    setSearchParams({ mode: isQr ? 'code' : 'qr' }, { replace: true });

  /* Load the catalogue (needed to build the mocked orders) */
  useEffect(() => {
    let cancelled = false;
    loadCatalog()
      .then((catalog) => { if (!cancelled) setItems(catalog.items); })
      .catch((err) => console.error('Failed to load item_list.json', err));
    return () => { cancelled = true; };
  }, []);

  /* Mock: the first 3 profiles are "scanned" automatically, all at once */
  useEffect(() => {
    if (items.length === 0 || profiles.length > 0) return;
    addProfiles(INITIAL_PROFILES, items);
  }, [items, profiles.length, addProfiles]);

  const nextFriend = EXTRA_PROFILES.find(
    (extra) => !profiles.some((profile) => profile.id === extra.id),
  );

  const handleAddFriend = () => {
    if (nextFriend) addProfiles([nextFriend], items);
  };

  return (
    <main className="scan">
      <p className="scan__tagline">{t('tagline')}</p>

      <div className="scan__brand">
        <h1 className="scan__brand-name">{t('brand')}</h1>
        <p className="scan__brand-sub">{t('brandSub')}</p>
      </div>
      <hr className="scan__divider" />

      <h2 className="scan__title">{t(isQr ? 'scanTitleQr' : 'scanTitleCode')}</h2>

      <button type="button" className="scan__toggle" onClick={toggleMode}>
        {t(isQr ? 'enterCode' : 'scanQr')}
      </button>

      {/* ── Scanned profiles ─────────────────────────────── */}
      <section className="scan__card" aria-label={t('scanPreorders')}>
        <p className="scan__card-label">{t('scanPreorders')}</p>

        <div ref={ref} className="scan__profiles" {...handlers}>
          {profiles.map((profile) => (
            <div key={profile.id} className="scan__profile">
              <ProfileAvatar profile={profile} checked />
              <span className="scan__profile-name">{profile.name}</span>
              <span className="scan__profile-count">
                {t('articleCount', { count: countByOwner(lines, profile.id) })}
              </span>
            </div>
          ))}

          {nextFriend && (
            <button
              type="button"
              className="scan__profile scan__profile--add"
              onClick={handleAddFriend}
              disabled={items.length === 0}
            >
              <span className="scan__add-circle" aria-hidden="true">+</span>
              <span className="scan__profile-name">{t('scanAddFriend')}</span>
              <span className="scan__profile-count">{t('scanAddFriendSub')}</span>
            </button>
          )}
        </div>

        <div className="scan__summary" aria-live="polite">
          <span>
            {t('preorderCount', { count: profiles.length })} ·{' '}
            {t('articleCount', { count: totalCount })}
          </span>
          <span className="scan__summary-total">{formatPrice(totalCents)}</span>
        </div>

        <p className="scan__hint">{t(isQr ? 'scanHintQr' : 'scanHintCode')}</p>
      </section>

      <div className="scan__spacer" />

      <button
        type="button"
        className="scan__access"
        onClick={() => navigate('/menu')}
        disabled={profiles.length === 0}
      >
        {t('scanAccess')}
      </button>
    </main>
  );
}