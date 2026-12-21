import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ContentProvider } from "./content.jsx";
import { CartProvider } from "./cart.jsx";
import { WishlistProvider } from "./wishlist.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ContentProvider>
        <CartProvider>
          <WishlistProvider>
            <App />
          </WishlistProvider>
        </CartProvider>
      </ContentProvider>
    </BrowserRouter>
  </React.StrictMode>
);
