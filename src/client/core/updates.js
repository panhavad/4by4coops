export function watchUpdates({ build, onVersion, onUpdate, onError }) {
  let checking = false;
  let updating = false;
  const check = async () => {
    if (checking || updating || document.hidden) return;
    checking = true;
    try {
      const response = await fetch('/version', { cache: 'no-store', signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error(`Version check failed: HTTP ${response.status}`);
      const info = await response.json();
      if (typeof info.version !== 'string') throw new Error('Invalid version response');
      onVersion(info);
      if (info.version !== build) {
        updating = true;
        onUpdate();
      }
    } catch (e) {
      onError(e);
    } finally {
      checking = false;
    }
  };
  const timer = setInterval(check, 15000);
  const visible = () => { if (!document.hidden) check(); };
  document.addEventListener('visibilitychange', visible);
  window.addEventListener('online', check);
  check();
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', visible);
    window.removeEventListener('online', check);
  };
}
