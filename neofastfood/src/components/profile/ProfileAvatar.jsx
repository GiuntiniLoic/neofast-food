import { useTranslation } from 'react-i18next';
import './ProfileAvatar.css';

/**
 * ProfileAvatar — round profile picture.
 * Props:
 *   profile – { name, variant } or null (= the whole group)
 *   size    – 'sm' | 'md'
 *   checked – show the "scanned" check badge
 */
export default function ProfileAvatar({ profile, size = 'md', checked = false }) {
  const { t } = useTranslation();
  const variant = profile?.variant ?? 'group';
  const label = profile?.name ?? t('groupOwner');

  return (
    <span
      className={`profile-avatar profile-avatar--${size} profile-avatar--${variant}`}
      role="img"
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor"
           strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
      {checked && <span className="profile-avatar__check" aria-hidden="true">✓</span>}
    </span>
  );
}