import React from "react";
import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <GoogleOAuthProvider clientId="622519039391-0nr7e91vm4j3c5nitt2757o9s4p7cgvp.apps.googleusercontent.com">
    <App />
  </GoogleOAuthProvider>
);
