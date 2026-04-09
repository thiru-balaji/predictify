import { startTransition, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppShell from "./components/AppShell.jsx";
import ToastViewport from "./components/ToastViewport.jsx";
import AssistantPage from "./pages/AssistantPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import ExplorePage from "./pages/ExplorePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import { authApi, productApi } from "./services/api.js";
import {
  isFirebaseConfigured,
  syncFirebaseBehavior,
  syncFirebaseCartState,
  syncFirebaseUserSession,
  trackFirebaseEvent
} from "./services/firebase.js";

const STORAGE_KEY = "sns-predictify-user";

function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function buildTotals(baseTotals, cartItems) {
  const savings = cartItems.reduce((sum, item) => {
    const original = Number(item.originalPrice ?? item.price ?? 0);
    const price = Number(item.price ?? 0);
    return sum + Math.max(0, (original - price) * Number(item.quantity ?? 1));
  }, 0);

  return {
    ...(baseTotals ?? { subtotal: 0, itemCount: 0 }),
    savings: Number(savings.toFixed(2))
  };
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [cart, setCart] = useState([]);
  const [totals, setTotals] = useState({ subtotal: 0, itemCount: 0, savings: 0 });
  const [agentMessage, setAgentMessage] = useState("Sign in to activate the AI shopping agent.");
  const [budgetProfile, setBudgetProfile] = useState({ min: 0, max: 0 });
  const [trending, setTrending] = useState([]);
  const [peopleAlsoBuy, setPeopleAlsoBuy] = useState([]);
  const [suggestionProducts, setSuggestionProducts] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [userTag, setUserTag] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busyProductId, setBusyProductId] = useState(null);
  const [error, setError] = useState("");
  const [toasts, setToasts] = useState([]);

  const addToast = ({ title, message }) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, title, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2600);
  };

  const dismissToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const mirrorCartState = (targetUser, nextCart, nextTotals) => {
    if (!targetUser?.id || !isFirebaseConfigured) {
      return;
    }

    syncFirebaseCartState(targetUser.id, nextCart, nextTotals).catch(() => {});
  };

  async function loadDashboard() {
    if (!user) {
      return;
    }

    const [productResponse, recommendationResponse, cartResponse] = await Promise.all([
      productApi.getProducts(),
      productApi.getRecommendations(),
      productApi.getCart()
    ]);

    const nextProducts = productResponse.data.products ?? [];
    const nextCart = cartResponse.data.cart ?? [];
    const nextRecommendations = recommendationResponse.data.recommendations ?? [];

    setProducts(nextProducts);
    setRecommendations(nextRecommendations);
    setCart(nextCart);
    setTotals(buildTotals(cartResponse.data.totals, nextCart));
    setAgentMessage(
      recommendationResponse.data.agentMessage ??
        productResponse.data.agentMessage ??
        "The AI agent is ready."
    );
    setBudgetProfile(recommendationResponse.data.budgetProfile ?? { min: 0, max: 0 });
    setTrending(productResponse.data.trending ?? []);
    setSuggestionProducts(cartResponse.data.suggestions ?? []);
    setRecentSearches(recommendationResponse.data.recentSearches ?? []);
    setUserTag(recommendationResponse.data.userTag ?? productResponse.data.userTag ?? null);
    mirrorCartState(user, nextCart, buildTotals(cartResponse.data.totals, nextCart));
  }

  useEffect(() => {
    if (!user) {
      return;
    }

    setLoading(true);
    loadDashboard()
      .catch((err) => {
        setError(err.response?.data?.message ?? "Could not load the dashboard.");
      })
      .finally(() => setLoading(false));
  }, [user]);

  const persistUser = (nextUser) => {
    setUser(nextUser);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    syncFirebaseUserSession(nextUser).catch(() => {});
  };

  const handleAuth = async (mode, payload) => {
    setLoading(true);
    setError("");

    try {
      const response = mode === "signup" ? await authApi.signup(payload) : await authApi.login(payload);
      persistUser(response.data.user);
      trackFirebaseEvent(mode === "signup" ? "sign_up" : "login", {
        method: "email"
      }).catch(() => {});
      return true;
    } catch (err) {
      setError(err.response?.data?.message ?? "Authentication failed.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const refreshAfterBehavior = async (productId, request, successToast) => {
    setBusyProductId(productId);
    setError("");

    try {
      const response = await request();
      if (response?.data?.peopleAlsoBuy) {
        setPeopleAlsoBuy(response.data.peopleAlsoBuy);
      }
      if (response?.data?.suggestions) {
        setSuggestionProducts(response.data.suggestions);
      }
      if (successToast) {
        addToast(successToast);
      }
      startTransition(() => {
        loadDashboard().catch((err) => {
          setError(err.response?.data?.message ?? "Could not refresh recommendations.");
        });
      });
      return response?.data;
    } catch (err) {
      setError(err.response?.data?.message ?? "Action failed.");
      return null;
    } finally {
      setBusyProductId(null);
    }
  };

  const handleTrack = (product) =>
    refreshAfterBehavior(product.id, async () => {
      const response = await productApi.track({ productId: product.id, action: "click" });
      if (user?.id) {
        trackFirebaseEvent("select_item", {
          item_id: String(product.id),
          item_name: product.name,
          item_category: product.category
        }).catch(() => {});
        syncFirebaseBehavior(user.id, product, "click").catch(() => {});
      }
      return response;
    });

  const handleAddToCart = (product) =>
    refreshAfterBehavior(
      product.id,
      async () => {
        const response = await productApi.updateCart({ productId: product.id, quantity: 1, action: "add" });
        if (user?.id) {
          trackFirebaseEvent("add_to_cart", {
            item_id: String(product.id),
            item_name: product.name,
            item_category: product.category,
            value: product.price ?? 0
          }).catch(() => {});
          syncFirebaseBehavior(user.id, product, "cart_add").catch(() => {});
        }
        return response;
      },
      {
        title: "Added to cart",
        message: `${product.name} is now in your basket.`
      }
    );

  const handleRemoveFromCart = (productId) =>
    refreshAfterBehavior(
      productId,
      async () => {
        const response = await productApi.updateCart({ productId, action: "remove" });
        if (user?.id) {
          trackFirebaseEvent("remove_from_cart", {
            item_id: String(productId)
          }).catch(() => {});
        }
        return response;
      },
      {
        title: "Removed from cart",
        message: "The item has been removed from your basket."
      }
    );

  const handleCheckout = async () => {
    const response = await productApi.checkout();
    trackFirebaseEvent("purchase", {
      value: totals.subtotal ?? 0,
      currency: "INR"
    }).catch(() => {});
    addToast({
      title: "Payment successful",
      message: "Your cart has been cleared and the order flow completed."
    });
    await loadDashboard();
    return response.data;
  };

  const handleLogout = () => {
    trackFirebaseEvent("logout").catch(() => {});
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setProducts([]);
    setRecommendations([]);
    setCart([]);
    setTotals({ subtotal: 0, itemCount: 0, savings: 0 });
    setAgentMessage("Sign in to activate the AI shopping agent.");
    setBudgetProfile({ min: 0, max: 0 });
    setTrending([]);
    setPeopleAlsoBuy([]);
    setSuggestionProducts([]);
    setRecentSearches([]);
    setUserTag(null);
    setError("");
    window.location.assign("/");
  };

  return (
    <BrowserRouter>
      <div className={busyProductId ? "cursor-progress" : ""}>
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />

        {error && (
          <div className="mx-auto mt-4 w-full max-w-[1500px] px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate to="/explore" replace />
              ) : (
                <LoginPage onAuthenticate={handleAuth} loading={loading} error={error} />
              )
            }
          />

          <Route
            path="/signup"
            element={
              user ? (
                <Navigate to="/explore" replace />
              ) : (
                <SignupPage
                  onSignup={(payload) => handleAuth("signup", payload)}
                  loading={loading}
                  error={error}
                />
              )
            }
          />

          <Route
            element={
              <ProtectedRoute user={user}>
                <AppShell user={user} onLogout={handleLogout} userTag={userTag} />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Navigate to="/explore" replace />} />
            <Route
              path="/explore"
              element={
                <ExplorePage
                  budgetProfile={budgetProfile}
                  cart={cart}
                  totals={totals}
                  onTrack={handleTrack}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                  setError={setError}
                  peopleAlsoBuy={peopleAlsoBuy}
                  trending={trending}
                  userTag={userTag}
                  recentSearches={recentSearches}
                  suggestionProducts={suggestionProducts}
                />
              }
            />
            <Route
              path="/checkout"
              element={<CheckoutPage cart={cart} totals={totals} onCheckout={handleCheckout} />}
            />
            <Route
              path="/products"
              element={
                <ProductsPage
                  products={products}
                  cart={cart}
                  totals={totals}
                  onTrack={handleTrack}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                  trending={trending}
                  suggestionProducts={suggestionProducts}
                />
              }
            />
            <Route
              path="/assistant"
              element={
                <AssistantPage
                  onTrack={handleTrack}
                  onAddToCart={handleAddToCart}
                  setError={setError}
                />
              }
            />
          </Route>

          <Route path="*" element={<Navigate to={user ? "/explore" : "/"} replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
