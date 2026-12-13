# goodthings — Online Shopping Cart

A responsive storefront built with React, Vite, `useReducer`, and the Context API.

## Run locally

```bash
npm ci
npm run dev
```

## Cart features

- Browse, filter, and sort products.
- Add products, adjust quantities, or remove items.
- Apply `SAVE10` (10%), `GOOD15` (15%), or `WELCOME20` (20%).
- See the discount, 18% GST, and grand total in the order summary.

The checkout button is a demo placeholder; payment processing is not included.

## Deployment

Pushing to `main` builds the Vite app and deploys it to GitHub Pages using the workflow in `.github/workflows/deploy.yml`.
