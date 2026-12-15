// Giriş durumunu bütün uygulamaya dağıtan Context.
// Herhangi bir bileşen `const { user, isAdmin } = useAuth()` diyerek kimin giriş yaptığını öğrenir.
import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null); // Firebase'in kullanıcı nesnesi
  const [me, setMe] = useState(null);                     // Backend'den gelen { id, email, role }
  const [loading, setLoading] = useState(true);           // İlk kontrol bitene kadar true

  useEffect(() => {
    // Firebase giriş/çıkışta (ve sayfa yenilendiğinde) bu fonksiyonu çağırır
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        try {
          // Rolü backend'den öğreniyoruz: bu çağrı aynı zamanda kullanıcıyı users tablosuna kaydeder
          const { data } = await api.get("/me");
          setMe(data);
        } catch {
          setMe(null);
        }
      } else {
        setMe(null);
      }
      setLoading(false);
    });
    return unsubscribe; // Bileşen kaldırılınca dinlemeyi bırak
  }, []);

  const value = {
    user: firebaseUser,
    me,
    isAdmin: me?.role === "ADMIN",
    loading,
    login: (email, password) => signInWithEmailAndPassword(auth, email, password),
    register: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    logout: () => signOut(auth),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
