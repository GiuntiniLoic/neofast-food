import TimeBatteryHeader from '../time_battery_header/TimeBatteryHeader.jsx';
import './PhoneScreen.css';

/**
 * PhoneScreen — skeleton of one smartphone screen:
 *   status bar · optional fixed header · scrolling content · fixed footer · home indicator
 *
 * Props:
 *   header      – content pinned under the status bar (optional)
 *   headerTone  – 'plain' (cream background) | 'red' (red header, white status bar)
 *   footer      – content pinned at the bottom (optional)
 *   children    – scrolling content
 */
export default function PhoneScreen({ header, headerTone = 'plain', footer, children }) {
  const isRed = headerTone === 'red';

  return (
    <div className="phone-screen">
      <div className={`phone-screen__top${isRed ? ' phone-screen__top--red' : ''}`}>
        <TimeBatteryHeader tone={isRed ? 'light' : 'dark'} />
        {header}
      </div>

      <main className="phone-screen__content">{children}</main>

      <div className="phone-screen__bottom">
        {footer && <div className="phone-screen__footer">{footer}</div>}
        <div className="phone-screen__home" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
