import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ErrorBoundary } from "./components/ErrorBoundary";
import App from "./App.tsx";
import "./index.css";
import "./lib/i18n";

const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID").trim();
console.log("Initializing Google Auth with Client ID:", clientId);

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <GoogleOAuthProvider 
      clientId={clientId}
      onScriptLoadError={() => console.warn("Google Sign-In script failed to load")}
    >
      <App />
    </GoogleOAuthProvider>
  </ErrorBoundary>
);
