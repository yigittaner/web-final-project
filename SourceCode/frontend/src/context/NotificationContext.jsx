// Kısa bildirimler ("Added to cart", "Order placed"): ekranın altında birkaç saniye görünür.
// Kullanım: const notify = useNotify(); notify("Added to cart"); notify("Failed", "error");
import { createContext, useCallback, useContext, useState } from "react";
import { Alert, Snackbar } from "@mui/material";

const NotificationContext = createContext(() => {});

export function NotificationProvider({ children }) {
  const [state, setState] = useState({ open: false, message: "", severity: "success" });

  // useCallback: fonksiyon her render'da yeniden oluşmasın (useEffect bağımlılıklarında güvenle kullanılsın)
  const notify = useCallback((message, severity = "success") => {
    setState({ open: true, message, severity });
  }, []);

  const handleClose = (_, reason) => {
    if (reason === "clickaway") return; // Sayfaya tıklayınca hemen kapanmasın
    setState((s) => ({ ...s, open: false }));
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Snackbar
        open={state.open} autoHideDuration={3000} onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleClose} severity={state.severity} variant="filled" sx={{ width: "100%" }}>
          {state.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotify() {
  return useContext(NotificationContext);
}
