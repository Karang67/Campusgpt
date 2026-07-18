import React from "react";
import { AppRouter } from "./router/AppRouter.jsx";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <AppRouter />
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: "#1a1a2e",
            color: "#e2e8f0",
            border: "1px solid rgba(255, 255, 255, 0.05)",
          },
        }}
      />
    </>
  );
}

export default App;
