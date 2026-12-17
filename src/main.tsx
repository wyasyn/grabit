import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { watchWindowFrame } from "./desktop/windowFrame";
import "./desktop/theme";
import { native } from "./lib/ipc";
import "./styles/index.css";

if (native) watchWindowFrame();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
