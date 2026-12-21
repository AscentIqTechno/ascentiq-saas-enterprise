import { useEffect, useState, useCallback, useMemo } from 'react';
import { Sun, Moon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { hrmsApi } from '../../api/apps/hrmsApi.js';

const getGreetingKey = () => {
  const h = new Date().getHours();
  if (h < 12) return 'punch.greeting_morning';
  if (h < 17) return 'punch.greeting_afternoon';
  return 'punch.greeting_evening';
};

const fmtClock = (secs) => {
  if (secs < 0) secs = 0;
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
};

const fmtTime = (hhmm) => {
  if (!hhmm) return '—';
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export default function PunchCard({ userName }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [rec, setRec] = useState(null);
  const [now, setNow] = useState(Date.now());

  const load = useCallback(() => {
    hrmsApi.getMyToday()
      .then((res) => {
        const a = res?.attendance || res?.data?.attendance || null;
        setRec(a);
        setError(null);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || t('punch.failedLoad'));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  // Live tick — 1s interval while punched in and not yet out
  useEffect(() => {
    if (!rec?.checkIn || rec?.checkOut) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [rec?.checkIn, rec?.checkOut]);

  const elapsedSecs = useMemo(() => {
    if (!rec?.checkIn || rec?.checkOut) return 0;
    const [h, m] = rec.checkIn.split(':').map(Number);
    const start = new Date();
    start.setHours(h, m, 0, 0);
    return Math.floor((now - start.getTime()) / 1000);
  }, [rec?.checkIn, rec?.checkOut, now]);

  const punchIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await hrmsApi.punchIn();
      setRec(res?.attendance || res?.data?.attendance || null);
    } catch (err) {
      setError(err?.response?.data?.message || t('punch.punchInFailed'));
    } finally {
      setBusy(false);
    }
  };

  const punchOut = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await hrmsApi.punchOut();
      setRec(res?.attendance || res?.data?.attendance || null);
    } catch (err) {
      setError(err?.response?.data?.message || t('punch.punchOutFailed'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-background rounded-2xl border border-theme-border p-6 flex items-center gap-3">
        <Loader2 className="w-5 h-5 animate-spin text-theme-muted" />
        <span className="text-sm text-theme-muted">{t('punch.loadingStatus')}</span>
      </div>
    );
  }

  const notPunchedIn = !rec?.checkIn;
  const punchedInNotOut = rec?.checkIn && !rec?.checkOut;
  const done = rec?.checkIn && rec?.checkOut;

  return (
    <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-2xl border border-theme-border p-6 space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-sm text-theme-muted">{t(getGreetingKey())},</div>
          <div className="text-lg font-bold text-theme-text mt-0.5">{userName || 'there'}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-theme-muted">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notPunchedIn && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <div>
            <div className="text-sm text-theme-text font-medium">{t('punch.notPunchedIn')}</div>
            <div className="text-xs text-theme-muted mt-0.5">{t('punch.startDayHint')}</div>
          </div>
          <button
            onClick={punchIn}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl shadow-sm disabled:opacity-50 transition"
          >
            <Sun className="w-5 h-5" />
            {busy ? t('punch.punchingIn') : t('punch.punchIn')}
          </button>
        </div>
      )}

      {punchedInNotOut && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <div>
            <div className="text-sm text-theme-text font-medium">
              {t('punch.punchedInAt')} <span className="font-bold text-blue-700">{fmtTime(rec.checkIn)}</span>
            </div>
            <div className="text-xs text-theme-muted mt-1">
              {t('punch.workingFor')}{' '}
              <span className="font-mono font-semibold text-theme-text text-base tabular-nums">
                {fmtClock(elapsedSecs)}
              </span>
            </div>
          </div>
          <button
            onClick={punchOut}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded-xl shadow-sm disabled:opacity-50 transition"
          >
            <Moon className="w-5 h-5" />
            {busy ? t('punch.punchingOut') : t('punch.punchOut')}
          </button>
        </div>
      )}

      {done && (
        <div className="flex items-center gap-3 pt-2">
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-theme-text">{t('punch.doneForDay')}</div>
            <div className="text-xs text-theme-muted">
              {t('punch.in')} {fmtTime(rec.checkIn)} · {t('punch.out')} {fmtTime(rec.checkOut)}
              {rec.workHours ? ` · ${rec.workHours}h ${t('punch.worked')}` : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
