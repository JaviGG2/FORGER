import { useState, useEffect } from 'react';
import { auth, googleProvider, testConnection } from '../servicios/firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';

export default function AuthWidget() {
  const [user, setUser] = useState<User | null>(null);
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    testConnection().then((ok) => {
      setDbStatus(ok ? 'connected' : 'error');
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="flex items-center gap-3 text-xs font-medium ml-auto">
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-white/80">
        <span className={`w-2 h-2 rounded-full ${dbStatus === 'connected' ? 'bg-emerald-400 animate-pulse' : dbStatus === 'error' ? 'bg-rose-500' : 'bg-amber-400'}`} />
        <span className="hidden sm:inline">DB:</span> {dbStatus}
      </div>

      {user ? (
        <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1 rounded-full text-white">
          <span className="truncate max-w-[100px]">{user.displayName || user.email}</span>
          <button onClick={handleLogout} className="text-rose-400 hover:text-rose-300 ml-1">Salir</button>
        </div>
      ) : (
        <button
          onClick={handleLogin}
          className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full border border-white/20 transition-colors"
        >
          Entrar
        </button>
      )}
    </div>
  );
}
