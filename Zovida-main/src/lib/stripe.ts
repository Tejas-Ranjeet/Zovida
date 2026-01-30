import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PK as string | undefined;

export const stripePromise = (() => {
  if (!stripePublishableKey) {
    console.warn("VITE_STRIPE_PK is not set. Stripe will be unavailable.");
    return Promise.resolve(null);
  }
  return loadStripe(stripePublishableKey);
})();
