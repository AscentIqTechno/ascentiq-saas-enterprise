import { useState } from 'react';

const VARIANT_STYLES = {
  info:    { bg: 'bg-blue-600',   text: 'text-white' },
  success: { bg: 'bg-green-600',  text: 'text-white' },
  warning: { bg: 'bg-yellow-500', text: 'text-theme-text' },
  danger:  { bg: 'bg-red-600',    text: 'text-white' },
};

export default function AnnouncementBanner({ announcement }) {
  const [dismissed, setDismissed] = useState(false);

  if (!announcement?.enabled || dismissed) return null;
  if (!announcement?.message) return null;

  const style = VARIANT_STYLES[announcement?.variant] || VARIANT_STYLES.info;

  return (
    <div className={`${style.bg} ${style.text} px-4 py-2.5 text-sm font-medium`}>
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-3">
        <span className="text-center">{announcement.message}</span>
        {announcement?.dismissible !== false && (
          <button
            onClick={() => setDismissed(true)}
            className="ml-2 opacity-70 hover:opacity-100 transition"
            aria-label="Dismiss"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
