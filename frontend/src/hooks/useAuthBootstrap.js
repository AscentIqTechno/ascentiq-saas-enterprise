import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authApi } from '../api/authApi.js';
import { setUser, logout, setBootstrapped } from '../app/slices/authSlice.js';

/**
 * On app boot, verify the token is still valid by hitting /api/auth/me.
 * If invalid → logout and redirect to login.
 */
export function useAuthBootstrap() {
  const dispatch = useDispatch();
  const { accessToken, bootstrapped } = useSelector((s) => s.auth);

  useEffect(() => {
    // No token → nothing to verify
    if (!accessToken) {
      dispatch(setBootstrapped());
      return;
    }

    // Already verified
    if (bootstrapped) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await authApi.me();
        if (cancelled) return;
        dispatch(setUser(res?.data?.user));
        dispatch(setBootstrapped());
      } catch (err) {
        if (cancelled) return;
        // Token invalid → clear everything
        dispatch(logout());
      }
    })();

    return () => { cancelled = true; };
  }, [accessToken, bootstrapped, dispatch]);
}
