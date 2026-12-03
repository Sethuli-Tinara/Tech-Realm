import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/ibm-plex-mono";
import "./style.css";
import "./reference.css";
import "./motion.css";
import "./theme.css";
import "./immersive.css";
import "./hero-stage.css";
import "./polish.css";
import App from "./App.jsx";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
