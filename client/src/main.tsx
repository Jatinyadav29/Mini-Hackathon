import React from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import { queryClient } from "@/app/queryClient";
import { initAuth } from "@/features/auth/api/session";
import { clearLegacyStorage } from "@/lib/legacyStorage";
import { store } from "@/app/store";
import AppRoutes from "@/app/router/AppRoutes";
import "@/styles/index.css";

clearLegacyStorage();
void initAuth(queryClient);

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </Provider>
    </QueryClientProvider>
  </React.StrictMode>,
);
