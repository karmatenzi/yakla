import React, { useState, useEffect } from 'react';

export default function CartWidget() {
  const [cart, setCart] = useState({ items: [], total_price: 0 });
  const [isOpen, setIsOpen] = useState(false);

  // Fetch cart snapshot from Rails session data on initialize mount
  useEffect(() => {
    fetch('/cart', { headers: { 'Accept': 'application/json' } })
      .then(res => res.json())
      .then(data => setCart(data))
      .catch(err => console.error("Error fetching cart data:", err));

    // Listen for custom add-to-cart events emitted by product buttons
    const handleAddToCartEvent = (e) => {
      fetch('/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
        body: JSON.stringify({ product_id: e.detail.productId, quantity: 1 })
      })
      .then(res => {
        if (!res.ok) throw new Error(`Add to cart failed: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setCart(data);
        setIsOpen(true);
      })
      .catch(err => console.error(err));
    };

    window.addEventListener('cart:add', handleAddToCartEvent);
    return () => window.removeEventListener('cart:add', handleAddToCartEvent);
  }, []);

  const getCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

  const handleRemove = (id) => {
    fetch('/cart/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
      body: JSON.stringify({ product_id: id })
    })
    .then(res => res.json())
    .then(data => setCart(data));
  };

  const totalItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  
  const handleCheckout = () => {
  fetch('/checkout/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': getCsrfToken()
    }
  })
  .then(res => {
    if (res.status === 401) {
      // If the user isn't logged in, redirect them to Devise sign in page
      window.location.href = '/users/sign_in';
      return;
    }
    return res.json();
  })
  .then(data => {
    if (data && data.url) {
      window.location.href = data.url; // Redirect directly to Stripe checkout page!
    } else if (data && data.error) {
      alert(data.error);
    }
  })
  .catch(err => console.error("Checkout redirection failed:", err));
};

  return (
    <div className="relative z-50">
      {/* Floating Cart Launcher Button Icon */}
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-md">
        <svg xmlns="http://w3.org" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1,0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0,1-1.12-1.243l1.264-12A1.125 1.125 0 0,1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.625.625 0 1,1-1.25 0 .625.625 0 0,1 1.25 0Zm7.5 0a.625.625 0 1,1-1.25 0 .625.625 0 0,1 1.25 0Z" />
        </svg>
        {totalItemsCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold animate-pulse">
            {totalItemsCount}
          </span>
        )}
      </button>

      {/* Slide-out Sidebar Drawer Menu Display Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 bg-white shadow-2xl rounded-xl border border-gray-100 p-4 max-h-[400px] overflow-y-auto">
          <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3">Shopping Cart</h3>
          
          {cart.items.length === 0 ? (
            <p className="text-sm text-gray-500 py-4 text-center">Your cart is currently empty.</p>
          ) : (
            <>
              <div className="space-y-3">
                {cart.items.map(item => (
                  <div key={item.id} className="flex items-center justify-between gap-3">
                    <img src={item.image} className="w-12 h-12 object-cover rounded bg-gray-50" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                    <button onClick={() => handleRemove(item.id)} className="text-red-500 hover:text-red-700 text-xs font-bold">Remove</button>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 mt-4 pt-3 flex items-center justify-between">
                <span className="font-bold text-gray-800">Total:</span>
                <span className="font-black text-indigo-600">${cart.total_price.toFixed(2)}</span>
              </div>
              <button
              onClick={handleCheckout}
               className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm text-center">
                Proceed to Checkout
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
