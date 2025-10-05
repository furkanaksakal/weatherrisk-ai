import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// MSW setup for development
if (import.meta.env.DEV) {
  const { worker } = await import('./mocks/browser');
  worker.start({
    onUnhandledRequest: 'bypass',
  });
}

createRoot(document.getElementById("root")!).render(<App />);
