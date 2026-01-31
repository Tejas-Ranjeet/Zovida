import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.tsx";
import "./index.css";
import "./lib/i18n";

createRoot(document.getElementById("root")!).render(
  <GoogleOAuthProvider 
    clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID"}
    onScriptLoadError={() => console.warn("Google Sign-In script failed to load")}
  >
    <App />
  </GoogleOAuthProvider>
);
