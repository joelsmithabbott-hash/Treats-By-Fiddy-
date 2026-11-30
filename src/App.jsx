
import React, { useMemo, useState } from "react";
import { menuCategories, products, businessInfo, formatPrice } from "./data.js";

export default function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);

  const filteredProducts = useMemo(() => {
    return category === "All"
      ? products
      : products.filter(item => item.category === category);
  }, [category]);

  const addToCart = product => {
    if (product.price === null) {
      alert("Please contact us for today's price.");
      return;
    }

    setCart(previous => {
      const found = previous.find(item => item.id === product.id);

      if (found) {
        return previous.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart(previous =>
      previous
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const orderOnWhatsApp = () => {
    if (!cart.length) {
      alert("Your cart is empty.");
      return;
    }

    const message = [
      "Hello Treats By Fiddy! I'd like to place an order.",
      "",
      ...cart.map(item =>
        `${item.quantity} x ${item.name} — ${formatPrice(item.price)}`
      ),
      "",
      `Total: ${formatPrice(total)}`,
      "",
      "Please confirm my order. Thank you!"
    ].join("\n");

    window.open(
      `https://wa.me/${businessInfo.phone.replace("+", "")}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">TF</span>
          <span>TREATS BY FIDDY</span>
        </div>
        <a className="cart-link" href="#cart">
          🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </a>
      </header>

      <section className="hero">
        <p className="eyebrow">WELCOME TO TREATS BY FIDDY</p>
        <h1>Good food.<br /><span>Good mood.</span></h1>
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
        <h2>Wholesome taste.<br />Unforgettable moments.</h2>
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
                <span className="popular-label">CUSTOMER FAVOURITE</span>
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

      <section className="cart-section" id="cart">
        <p className="eyebrow">YOUR SELECTION</p>
        <h2>Your Shopping Cart</h2>

        {cart.length === 0 ? (
          <p className="empty-cart">Your cart is waiting for something delicious!</p>
        ) : (
          <>
            {cart.map(item => (
              <div className="cart-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <p>{formatPrice(item.price)} each</p>
                </div>
                <div className="quantity">
                  <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <strong>{item.quantity}</strong>
                  <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            ))}

            <div className="cart-total">
              <strong>Total</strong>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button className="checkout-button" onClick={orderOnWhatsApp}>
              Continue Order on WhatsApp
            </button>
          </>
        )}
      </section>

      <footer>
        <strong>TREATS BY FIDDY</strong>
        <p>Wholesome taste. Always.</p>
        <a href={`https://wa.me/${businessInfo.phone.replace("+", "")}`}>
          Chat with us on WhatsApp
        </a>
        <small>© 2026 Treats By Fiddy</small>
      </footer>
    </main>
  );
}
