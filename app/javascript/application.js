import React from 'react';
import { createRoot } from 'react-dom/client';
import ProductGallery from './components/ProductGallery';
import CartWidget from './components/CartWidget';

const roots = new WeakMap();

function mountComponents() {
  const galleryContainer = document.getElementById('react-product-gallery');
  if (galleryContainer && !roots.has(galleryContainer)) {
    const root = createRoot(galleryContainer);
    roots.set(galleryContainer, root);
    const images = galleryContainer.getAttribute('data-images');
    root.render(<ProductGallery images={images} />);
  }

  const cartContainer = document.getElementById('react-cart-widget');
  if (cartContainer && !roots.has(cartContainer)) {
    const root = createRoot(cartContainer);
    roots.set(cartContainer, root);
    root.render(<CartWidget />);
  }
}

document.addEventListener('turbo:load', mountComponents);
