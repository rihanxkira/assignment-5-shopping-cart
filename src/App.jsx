import { useMemo, useState } from 'react';
import { calculateTotals } from './cart.js';
import { products } from './data/products.js';
import { useCart } from './context/CartContext.jsx';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

function Icon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (name === 'bag') {
    return <svg {...common}><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>;
  }
  if (name === 'search') {
    return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></svg>;
  }
  if (name === 'heart') {
    return <svg {...common}><path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" /></svg>;
  }
  if (name === 'star') {
    return <svg {...common} fill="currentColor" stroke="none"><path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.4l6.3-.9L12 2.8Z" /></svg>;
  }
  if (name === 'arrow') {
    return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
  }
  if (name === 'close') {
    return <svg {...common}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  }
  if (name === 'truck') {
    return <svg {...common}><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></svg>;
  }
  return null;
}

function Header({ itemCount }) {
  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="goodthings home">
        <span className="brand-mark">g.</span>goodthings
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a className="active" href="#shop">Shop all</a>
        <a href="#shop">Home & living</a>
        <a href="#shop">Self care</a>
        <a href="#shop">Our story</a>
      </nav>
      <div className="header-actions">
        <button className="icon-button search-button" aria-label="Search products"><Icon name="search" /></button>
        <button className="icon-button account-button" aria-label="Your favourites"><Icon name="heart" /></button>
        <a className="cart-link" href="#cart" aria-label={`Shopping bag with ${itemCount} items`}>
          <Icon name="bag" /><span className="cart-label">Bag</span><span className="cart-count">{itemCount}</span>
        </a>
      </div>
    </header>
  );
}

function ProductCard({ product, quantity, onAdd }) {
  return (
    <article className="product-card">
      <div className={`product-image ${product.tone}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button className="favorite-button" aria-label={`Add ${product.name} to favourites`}><Icon name="heart" size={17} /></button>
        {quantity > 0 && <span className="in-bag-tag">{quantity} in bag</span>}
      </div>
      <div className="product-info">
        <div className="product-meta"><span>{product.category}</span><span className="rating"><Icon name="star" size={12} /> {product.rating}</span></div>
        <h3>{product.name}</h3>
        <div className="product-bottom">
          <span className="product-price">{currency.format(product.price)}</span>
          <button className="add-button" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}>
            <span>{quantity ? 'Add one more' : 'Add to bag'}</span><span className="add-plus">+</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function CartItem({ item, onQuantity, onRemove }) {
  return (
    <div className="cart-item">
      <div className={`cart-thumb ${item.tone}`}><img src={item.image} alt="" /></div>
      <div className="cart-item-info">
        <div className="cart-item-heading">
          <div><h3>{item.name}</h3><span>{item.category}</span></div>
          <button className="remove-button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}><Icon name="close" size={16} /></button>
        </div>
        <div className="cart-item-bottom">
          <div className="quantity-control" aria-label={`Quantity for ${item.name}`}>
            <button onClick={() => onQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">−</button>
            <span aria-live="polite">{item.quantity}</span>
            <button onClick={() => onQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">+</button>
          </div>
          <strong>{currency.format(item.price * item.quantity)}</strong>
        </div>
      </div>
    </div>
  );
}

function OrderSummary({ items, coupon, couponError, dispatch }) {
  const [couponCode, setCouponCode] = useState('');
  const totals = calculateTotals(items, coupon);

  function applyCoupon(event) {
    event.preventDefault();
    dispatch({ type: 'apply-coupon', code: couponCode });
    setCouponCode('');
  }

  return (
    <section className="summary-card" aria-labelledby="summary-title">
      <div className="summary-heading"><h2 id="summary-title">Order summary</h2><span>{items.length} {items.length === 1 ? 'item' : 'items'}</span></div>
      <form className="coupon-form" onSubmit={applyCoupon}>
        <label htmlFor="coupon-code">Have a little code?</label>
        {coupon ? (
          <div className="applied-coupon">
            <span><span className="coupon-check">✓</span> {coupon.code} <small>{coupon.discount}% off</small></span>
            <button type="button" onClick={() => dispatch({ type: 'remove-coupon' })}>Remove</button>
          </div>
        ) : (
          <>
            <div className="coupon-input-row">
              <input id="coupon-code" value={couponCode} onChange={(event) => setCouponCode(event.target.value)} placeholder="Enter coupon code" autoComplete="off" />
              <button type="submit" disabled={!couponCode.trim()}>Apply</button>
            </div>
            {couponError && <p className="coupon-error" role="alert">{couponError}</p>}
            <p className="coupon-hint">Try <button type="button" onClick={() => setCouponCode('SAVE10')}>SAVE10</button> or <button type="button" onClick={() => setCouponCode('WELCOME20')}>WELCOME20</button></p>
          </>
        )}
      </form>

      <div className="totals-list">
        <div><span>Subtotal</span><span>{currency.format(totals.subtotal)}</span></div>
        {coupon && <div className="discount-line"><span>Discount ({coupon.discount}%)</span><span>− {currency.format(totals.discount)}</span></div>}
        <div><span>GST <small>(18%)</small></span><span>{currency.format(totals.gst)}</span></div>
        <div className="shipping-line"><span>Shipping</span><span className="free-shipping">FREE</span></div>
      </div>
      <div className="grand-total"><span>Total <small>incl. GST</small></span><strong>{currency.format(totals.total)}</strong></div>
      <button className="checkout-button" disabled={!items.length} onClick={() => window.alert('Thanks for shopping with goodthings! Checkout is ready for your next step.')}>
        Continue to checkout <Icon name="arrow" size={18} />
      </button>
      <div className="safe-checkout"><span className="lock-icon">⌑</span> Safe & secure checkout</div>
      <div className="shipping-note"><Icon name="truck" size={19} /><span><strong>A little treat from us</strong><br />Free shipping on every order</span></div>
    </section>
  );
}

function App() {
  const { state, dispatch } = useCart();
  const [activeFilter, setActiveFilter] = useState('All good things');
  const [sortOrder, setSortOrder] = useState('featured');
  const categories = ['All good things', 'Home & living', 'Self care', 'Accessories', 'Stationery'];
  const visibleProducts = useMemo(
    () => {
      const filtered = activeFilter === 'All good things'
        ? [...products]
        : products.filter((product) => product.category === activeFilter);
      if (sortOrder === 'price-ascending') filtered.sort((a, b) => a.price - b.price);
      if (sortOrder === 'price-descending') filtered.sort((a, b) => b.price - a.price);
      return filtered;
    },
    [activeFilter, sortOrder],
  );
  const itemCount = state.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <div id="top" className="app-shell">
      <div className="announcement"><span>Little things, thoughtfully made.</span><span>Free shipping on every order <span className="announcement-arrow">↗</span></span></div>
      <Header itemCount={itemCount} />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> THE GOOD STUFF, ALL IN ONE PLACE</span>
            <h1>Everyday,<br /><em>made better.</em></h1>
            <p>Considered pieces for slower mornings, softer landings, and all the in-between.</p>
            <a className="hero-link" href="#shop">Find your new favourite <span><Icon name="arrow" size={16} /></span></a>
          </div>
          <div className="hero-art" aria-label="A calm, sunlit collection of everyday objects">
            <div className="hero-sun" />
            <div className="hero-pedestal pedestal-back" />
            <div className="hero-pedestal pedestal-front" />
            <div className="hero-plant"><i /><i /><i /><i /><b /></div>
            <div className="hero-vase"><span /></div>
            <div className="hero-orbit">GOOD THINGS • GOOD DAYS • </div>
            <span className="hero-sticker">made<br />with care <span>✳</span></span>
          </div>
          <div className="hero-index"><span>01</span><span className="index-line" /><span>03</span></div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-topline"><span>THE LITTLE THINGS THAT MAKE A BIG DIFFERENCE</span><span>01 — 06</span></div>
          <div className="shop-heading">
            <div><h2>A few good things.</h2><p>Useful, lovely, and made to be kept.</p></div>
            <div className="shop-controls">
              <label htmlFor="sort-products">Sort by</label>
              <select id="sort-products" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-ascending">Price: low to high</option>
                <option value="price-descending">Price: high to low</option>
              </select>
            </div>
          </div>
          <div className="shop-layout">
            <div className="product-area">
              <div className="category-tabs" role="tablist" aria-label="Filter products by category">
                {categories.map((category) => (
                  <button key={category} role="tab" aria-selected={activeFilter === category} className={activeFilter === category ? 'selected' : ''} onClick={() => setActiveFilter(category)}>
                    {category}
                  </button>
                ))}
              </div>
              <div className="product-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    quantity={state.items.find((item) => item.id === product.id)?.quantity ?? 0}
                    onAdd={(selectedProduct) => dispatch({ type: 'add', product: selectedProduct })}
                  />
                ))}
              </div>
            </div>
            <aside className="cart-panel" id="cart">
              <div className="cart-panel-heading"><div><span className="cart-kicker">YOUR LITTLE COLLECTION</span><h2>Your bag <span>{itemCount}</span></h2></div><span className="bag-sparkle">✳</span></div>
              {state.items.length ? (
                <div className="cart-items">
                  {state.items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onQuantity={(id, quantity) => dispatch({ type: 'set-quantity', id, quantity })}
                      onRemove={(id) => dispatch({ type: 'remove', id })}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-cart">
                  <span className="empty-bag"><Icon name="bag" size={25} /></span>
                  <p>Your bag is taking a little breather.</p>
                  <span>Add something lovely to get started.</span>
                </div>
              )}
              <OrderSummary items={state.items} coupon={state.coupon} couponError={state.couponError} dispatch={dispatch} />
            </aside>
          </div>
        </section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#top"><span className="brand-mark">g.</span>goodthings</a><span>Good things, for the everyday.</span><span>© 2025 goodthings studio</span></footer>
    </div>
  );
}

export default App;
