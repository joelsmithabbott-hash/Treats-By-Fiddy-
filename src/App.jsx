
import React from "react";

export default function App() {
  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">TF</span>
          <span>TREATS BY FIDDY</span>
        </div>
        <button className="menu-button">☰</button>
      </header>

      <section className="hero">
        <p className="eyebrow">WELCOME TO TREATS BY FIDDY</p>
        <h1>Good food.<br /><span>Good mood.</span></h1>
        <p className="hero-text">
          Delicious moments, freshly prepared.
          Your favourite treats are just a tap away.
        </p>
        <button className="order-button">
          Explore Our Menu ↓
        </button>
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

      <section className="coming-soon">
        <span>01 — YOUR FOOD, YOUR WAY</span>
        <h2>Your next favourite meal starts here.</h2>
        <p>Our online ordering experience is being prepared.</p>
      </section>

      <footer>
        <strong>TREATS BY FIDDY</strong>
        <p>Wholesome taste. Always.</p>
        <small>© 2026 Treats By Fiddy</small>
      </footer>
    </main>
  );
}
