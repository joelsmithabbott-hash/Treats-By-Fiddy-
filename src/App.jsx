
import React, { useEffect, useMemo, useState } from "react";
import {
  menuCategories,
  products,
  businessInfo,
  formatPrice
} from "./data.js";
import { supabase } from "./supabase.js";

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [authMethod, setAuthMethod] = useState("email");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpPending, setOtpPending] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [orderReference, setOrderReference] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    orderType: "Pickup",
    address: "",
    payment: "Cash",
    note: ""
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setAuthLoading(false);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleAuth = async (event) => {
    event.preventDefault();
    setAuthBusy(true);
    setAuthMessage("");

    try {
      if (otpPending) {
        const { error } = await supabase.auth.verifyOtp({
          phone: authPhone.trim(),
          token: otp.trim(),
          type: "sms"
        });

        if (error) throw error;

        setOtpPending(false);
        setAuthMessage("Phone verified. You can now continue.");
        return;
      }

      if (authMode === "signup") {
        if (!authName.trim()) {
          throw new Error("Please enter your full name.");
        }

        if (authMethod === "email") {
          const { data, error } = await supabase.auth.signUp({
            email: authEmail.trim(),
            password: authPassword,
            options: {
              data: { full_name: authName.trim() }
            }
          });

          if (error) throw error;

          if (data.session) {
            setSession(data.session);
          } else {
            setAuthMessage(
              "Account created! Check your email and confirm your address before logging in."
            );
          }
        } else {
          const { data, error } = await supabase.auth.signUp({
            phone: authPhone.trim(),
            password: authPassword,
            options: {
              data: { full_name: authName.trim() }
            }
          });

          if (error) throw error;

          if (data.session) {
            setSession(data.session);
          } else {
            setOtpPending(true);
            setAuthMessage(
              "A verification code has been requested. Enter the SMS code below."
            );
          }
        }
      } else {
        const credentials = authMethod === "email"
          ? {
              email: authEmail.trim(),
              password: authPassword
            }
          : {
              phone: authPhone.trim(),
              password: authPassword
            };

        const { data, error } =
          await supabase.auth.signInWithPassword(credentials);

        if (error) throw error;
        setSession(data.session);
      }
    } catch (error) {
      setAuthMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthMessage(error.message);
      return;
    }
    setCart([]);
    setOrderReference("");
  };

  const filteredProducts = useMemo(() => {
    return category === "All"
      ? products
      : products.filter(p => p.category === category);
  }, [category]);

  const itemCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const addToCart = product => {
    if (product.price === null) {
      alert("Please contact us for today's price.");
      return;
    }

    setCart(previous => {
      const found = previous.find(p => p.id === product.id);

      if (found) {
        return previous.map(p =>
          p.id === product.id
            ? { ...p, quantity: p.quantity + 1 }
            : p
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });

    setMessage(product.name + " added to your cart!");
    window.setTimeout(() => setMessage(""), 2500);
  };

  const changeQuantity = (id, amount) => {
    setCart(previous =>
      previous
        .map(p =>
          p.id === id
            ? { ...p, quantity: p.quantity + amount }
            : p
        )
        .filter(p => p.quantity > 0)
    );
  };

  const updateCustomer = (field, value) => {
    setCustomer(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const placeOrder = async event => {
    event.preventDefault();

    if (!cart.length) {
      alert("Your cart is empty.");
      return;
    }

    if (!customer.name.trim() || !customer.phone.trim()) {
      alert("Please enter your name and phone number.");
      return;
    }

    if (
      customer.orderType === "Delivery" &&
      !customer.address.trim()
    ) {
      alert("Please enter your delivery address.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    const orderItems = cart.map(item => ({
      product_id: item.id,
      name: item.name,
      quantity: item.quantity,
      unit_price: item.price,
      subtotal: item.price * item.quantity
    }));

    try {
      const { data, error } = await supabase.rpc(
        "place_customer_order",
        {
          p_customer_name: customer.name.trim(),
          p_customer_phone: customer.phone.trim(),
          p_order_type: customer.orderType,
          p_delivery_address:
            customer.orderType === "Delivery"
              ? customer.address.trim()
              : null,
          p_payment_method: customer.payment,
          p_special_instructions: customer.note.trim(),
          p_items: orderItems,
          p_total: total
        }
      );

      if (error) throw error;
      if (!data) throw new Error("No order confirmation was returned.");

      setOrderReference(data);
      setCart([]);
      setCheckoutOpen(false);
      setCustomer({
        name: "",
        phone: "",
        orderType: "Pickup",
        address: "",
        payment: "Cash",
        note: ""
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Order submission failed:", error);
      setMessage(
        error.message || "We could not submit your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    border: "1px solid #dfd4bf",
    borderRadius: "9px",
    background: "#fffdf8",
    color: "#211b13",
    fontSize: "15px",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "18px",
    fontWeight: "700",
    fontSize: "14px"
  };

  if (authLoading) {
    return (
      <main style={authPageStyle}>
        <h2 style={{ color: "#f5c542" }}>TREATS BY FIDDY</h2>
        <p>Loading your account...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main style={authPageStyle}>
        <section style={authCardStyle}>
          <div style={{ fontSize: "42px" }}>🍔 🧇</div>
          <h1 style={{ color: "#f5c542", marginBottom: "5px" }}>
            TREATS BY FIDDY
          </h1>
          <p style={{ color: "#e8dfd0", marginTop: "0" }}>
            Wholesome taste. Always.
          </p>

          <h2 style={{ marginTop: "30px" }}>
            {otpPending
              ? "Verify your phone"
              : authMode === "login"
                ? "Welcome back!"
                : "Create your account"}
          </h2>

          {!otpPending && (
            <>
              <div style={authToggleStyle}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("email");
                    setAuthMessage("");
                  }}
                  style={authMethod === "email" ? activeAuthTab : authTab}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod("phone");
                    setAuthMessage("");
                  }}
                  style={authMethod === "phone" ? activeAuthTab : authTab}
                >
                  Phone
                </button>
              </div>

              <div style={authToggleStyle}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthMessage("");
                  }}
                  style={authMode === "login" ? activeAuthTab : authTab}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setAuthMessage("");
                  }}
                  style={authMode === "signup" ? activeAuthTab : authTab}
                >
                  Sign up
                </button>
              </div>
            </>
          )}

          <form onSubmit={handleAuth}>
            {otpPending ? (
              <label style={authLabelStyle}>
                SMS verification code
                <input
                  style={authInputStyle}
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  placeholder="Enter the code"
                  inputMode="numeric"
                  required
                />
              </label>
            ) : (
              <>
                {authMode === "signup" && (
                  <label style={authLabelStyle}>
                    Full name
                    <input
                      style={authInputStyle}
                      value={authName}
                      onChange={e => setAuthName(e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </label>
                )}

                {authMethod === "email" ? (
                  <label style={authLabelStyle}>
                    Email address
                    <input
                      style={authInputStyle}
                      type="email"
                      value={authEmail}
                      onChange={e => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </label>
                ) : (
                  <label style={authLabelStyle}>
                    Phone number
                    <input
                      style={authInputStyle}
                      type="tel"
                      value={authPhone}
                      onChange={e => setAuthPhone(e.target.value)}
                      placeholder="+234..."
                      required
                    />
                  </label>
                )}

                <label style={authLabelStyle}>
                  Password
                  <input
                    style={authInputStyle}
                    type="password"
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    placeholder="Enter your password"
                    minLength={6}
                    required
                  />
                </label>
              </>
            )}

            <button
              type="submit"
              disabled={authBusy}
              style={authSubmitStyle}
            >
              {authBusy
                ? "Please wait..."
                : otpPending
                  ? "Verify phone"
                  : authMode === "login"
                    ? "Login"
                    : "Create account"}
            </button>
          </form>

          {authMessage && (
            <p style={authMessageStyle}>{authMessage}</p>
          )}

          {otpPending && (
            <button
              type="button"
              onClick={() => {
                setOtpPending(false);
                setOtp("");
                setAuthMessage("");
              }}
              style={authBackStyle}
            >
              Go back
            </button>
          )}

          <p style={{
            color: "#c8bda9",
            fontSize: "12px",
            marginTop: "25px"
          }}>
            Your delicious experience starts here.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">TF</span>
          <span>TREATS BY FIDDY</span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <a className="cart-link" href="#cart">
            🛒 Cart ({itemCount})
          </a>
          <button onClick={logout} className="add-button">
            Logout
          </button>
        </div>
      </header>

      {orderReference && (
        <section style={{
          padding: "30px 7%",
          background: "#e9f6e8",
          color: "#174b25",
          textAlign: "center"
        }}>
          <h2>🎉 Order received!</h2>
          <p>Thank you for ordering from Treats By Fiddy.</p>
          <p style={{ marginTop: "12px", fontWeight: "bold" }}>
            Your order reference:
          </p>
          <strong style={{
            display: "block",
            marginTop: "8px",
            overflowWrap: "anywhere"
          }}>
            {orderReference}
          </strong>
          <p>Your order is awaiting confirmation.</p>
          <button
            className="add-button"
            style={{ marginTop: "15px" }}
            onClick={() => setOrderReference("")}
          >
            Continue Shopping
          </button>
        </section>
      )}

      <section className="hero">
        <p className="eyebrow">WELCOME TO TREATS BY FIDDY</p>
        <h1>
          Good food.<br />
          <span>Good mood.</span>
        </h1>
        <p className="hero-text">
          Delicious moments, freshly prepared.
          Your favourite treats are just a tap away.
        </p>
        <a className="order-button" href="#menu">
          Explore Our Menu ↓
        </a>
        <div className="hero-decoration">✦</div>
      </section>

      <section className="welcome">
        <p className="eyebrow">MADE WITH LOVE</p>
        <h2>
          Wholesome taste.<br />
          Unforgettable moments.
        </h2>
        <p>
          From fluffy waffles and pancakes to juicy burgers
          and delicious shawarma, there's something special
          waiting for you.
        </p>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-heading">
          <p className="eyebrow">FRESHLY PREPARED FOR YOU</p>
          <h2>Explore Our Menu</h2>
          <p>Find something delicious today.</p>
        </div>

        <div className="categories">
          {menuCategories.map(item => (
            <button
              key={item}
              className={category === item ? "category active" : "category"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="products">
          {filteredProducts.map(product => (
            <article className="product-card" key={product.id}>
              <div className="product-placeholder">
                {product.category === "Waffles" ? "🧇" :
                 product.category === "Pancakes" ? "🥞" :
                 product.category === "Burgers" ? "🍔" :
                 product.category === "Shawarma" ? "🌯" : "🍗"}
              </div>

              {product.popular && (
                <span className="popular-label">
                  CUSTOMER FAVOURITE
                </span>
              )}

              <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-bottom">
                  <strong>{formatPrice(product.price)}</strong>
                  <button
                    className="add-button"
                    onClick={() => addToCart(product)}
                  >
                    + Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {message && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          left: "5%",
          right: "5%",
          padding: "15px",
          background: "#17130d",
          color: "#f5c542",
          textAlign: "center",
          borderRadius: "10px",
          zIndex: 10
        }}>
          {message}
        </div>
      )}

      <section className="cart-section" id="cart">
        <p className="eyebrow">YOUR SELECTION</p>
        <h2>Your Shopping Cart</h2>

        {cart.length === 0 ? (
          <p className="empty-cart">
            Your cart is waiting for something delicious!
          </p>
        ) : (
          <>
            {cart.map(item => (
              <div className="cart-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>{formatPrice(item.price)} each</p>
                </div>
                <div className="quantity">
                  <button onClick={() => changeQuantity(item.id, -1)}>
                    −
                  </button>
                  <strong>{item.quantity}</strong>
                  <button onClick={() => changeQuantity(item.id, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}

            <div className="cart-total">
              <strong>Total</strong>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              className="checkout-button"
              onClick={() => {
                setCheckoutOpen(true);
                document.getElementById("checkout")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Proceed to Checkout →
            </button>
          </>
        )}
      </section>

      <section
        id="checkout"
        style={{
          maxWidth: "750px",
          margin: "auto",
          padding: "35px 7% 75px"
        }}
      >
        <p className="eyebrow">SECURE YOUR ORDER</p>
        <h2 style={{ fontSize: "32px", marginBottom: "12px" }}>
          Checkout
        </h2>
        <p style={{
          color: "#766d60",
          lineHeight: "1.7",
          marginBottom: "25px"
        }}>
          Complete your details to place your order.
        </p>

        {!checkoutOpen ? (
          <p className="empty-cart">
            Add items to your cart and tap Proceed to Checkout.
          </p>
        ) : (
          <form onSubmit={placeOrder}>
            <label style={labelStyle}>
              Full name
              <input
                style={inputStyle}
                required
                value={customer.name}
                onChange={e => updateCustomer("name", e.target.value)}
                placeholder="Your full name"
              />
            </label>

            <label style={labelStyle}>
              Phone number
              <input
                style={inputStyle}
                type="tel"
                required
                value={customer.phone}
                onChange={e => updateCustomer("phone", e.target.value)}
                placeholder="Your phone number"
              />
            </label>

            <label style={labelStyle}>
              Order type
              <select
                style={inputStyle}
                value={customer.orderType}
                onChange={e => updateCustomer("orderType", e.target.value)}
              >
                <option value="Pickup">Store pickup</option>
                <option value="Delivery">Home delivery</option>
              </select>
            </label>

            {customer.orderType === "Delivery" && (
              <label style={labelStyle}>
                Delivery address
                <textarea
                  style={{ ...inputStyle, minHeight: "90px" }}
                  required
                  value={customer.address}
                  onChange={e => updateCustomer("address", e.target.value)}
                  placeholder="Full address and nearby landmark"
                />
              </label>
            )}

            <label style={labelStyle}>
              Payment method
              <select
                style={inputStyle}
                value={customer.payment}
                onChange={e => updateCustomer("payment", e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank transfer</option>
              </select>
            </label>

            <label style={labelStyle}>
              Special instructions (optional)
              <textarea
                style={{ ...inputStyle, minHeight: "80px" }}
                value={customer.note}
                onChange={e => updateCustomer("note", e.target.value)}
                placeholder="Any special instructions?"
              />
            </label>

            <div style={{
              background: "#f2ecdf",
              padding: "20px",
              borderRadius: "12px",
              marginBottom: "20px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "19px",
                fontWeight: "900"
              }}>
                <span>Order total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <p style={{
                fontSize: "12px",
                color: "#766d60",
                marginTop: "10px"
              }}>
                Delivery fees will be confirmed by our team.
              </p>
            </div>

            <button
              type="submit"
              className="checkout-button"
              disabled={submitting || cart.length === 0}
            >
              {submitting ? "Submitting order..." : "Place Order"}
            </button>
          </form>
        )}
      </section>

      <footer>
        <strong>TREATS BY FIDDY</strong>
        <p>Wholesome taste. Always.</p>
        <a
          href={`https://wa.me/${businessInfo.phone.replace("+", "")}`}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-block",
            background: "#f5c542",
            color: "#17130d",
            padding: "13px 20px",
            borderRadius: "8px",
            fontWeight: "900"
          }}
        >
          💬 Contact Us on WhatsApp
        </a>
        <p style={{ marginTop: "18px" }}>
          Questions? We're happy to help.
        </p>
        <small>© 2026 Treats By Fiddy</small>
      </footer>
    </main>
  );
}

const authPageStyle = {
  minHeight: "100vh",
  background: "#17130d",
  color: "#fffdf8",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "22px",
  boxSizing: "border-box",
  fontFamily: "Arial, sans-serif"
};

const authCardStyle = {
  width: "100%",
  maxWidth: "430px",
  background: "#241e14",
  border: "1px solid #55452b",
  borderRadius: "18px",
  padding: "30px 22px",
  boxSizing: "border-box",
  textAlign: "center"
};

const authToggleStyle = {
  display: "flex",
  gap: "8px",
  margin: "15px 0"
};

const authTab = {
  flex: 1,
  padding: "12px 8px",
  borderRadius: "8px",
  border: "1px solid #655333",
  background: "#17130d",
  color: "#fffdf8",
  fontWeight: "bold"
};

const activeAuthTab = {
  ...authTab,
  background: "#f5c542",
  color: "#17130d",
  border: "1px solid #f5c542"
};

const authLabelStyle = {
  display: "block",
  textAlign: "left",
  fontWeight: "bold",
  fontSize: "14px",
  marginTop: "18px"
};

const authInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "14px",
  marginTop: "8px",
  border: "1px solid #dfd4bf",
  borderRadius: "9px",
  background: "#fffdf8",
  color: "#211b13",
  fontSize: "16px"
};

const authSubmitStyle = {
  width: "100%",
  padding: "15px",
  marginTop: "22px",
  border: "none",
  borderRadius: "9px",
  background: "#f5c542",
  color: "#17130d",
  fontWeight: "900",
  fontSize: "16px"
};

const authMessageStyle = {
  color: "#f5c542",
  fontSize: "14px",
  lineHeight: "1.6",
  marginTop: "18px"
};

const authBackStyle = {
  marginTop: "15px",
  padding: "10px 18px",
  background: "transparent",
  border: "1px solid #f5c542",
  borderRadius: "8px",
  color: "#f5c542"
};
