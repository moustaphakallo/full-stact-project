# PocketShop

PocketShop is a full-stack React and Express application.

## Setup

1. Copy `server/.env.example` to `server/.env`.
2. Copy `client/.env.example` to `client/.env`.
3. Install dependencies in `server` and `client`.
4. Set a unique `SHOP_USERNAME`, a unique 8–15 digit `SHOP_PHONE`, a strong `ADMIN_PASSWORD`, and a four-digit `ADMIN_PIN` in `server/.env`.
5. Start MongoDB and run the seed script once to create the shop administrator and sample products:

```bash
cd server
npm run seed
```

The shop administrator is also the account that receives payments. Do not use the example values in production.

The demo catalog contains 16 products. Their photos open a WhatsApp conversation with `+224 661 61 58 59` and a prefilled message naming the product. Demo products are added without overwriting products already in the database.

## Commands

```bash
cd server
npm install
npm run dev
```

From the repository root, `npm run dev` starts both the API and the client. Open `http://localhost:5173`. If MongoDB Atlas is not reachable in development, the API uses a temporary local replica set; its data is cleared when the API stops.

```bash
cd client
npm install
npm run dev
```

## Deployment

### MongoDB Atlas

Create an Atlas cluster and database user, allow the Render service network, and copy the connection string to Render:

```text
mongodb+srv://<user>:<password>@<cluster-host>/pocketshop?retryWrites=true&w=majority
```

Never commit the real connection string.

### Render

Deploy the repository using [render.yaml](../render.yaml). In the Render dashboard, set:

- `MONGODB_URI`: the Atlas connection string
- `SHOP_USERNAME`: the username created by the seed script
- `SHOP_PHONE`: the phone number created for the shop admin
- `CLIENT_URL`: comma-separated frontend origins when using direct browser-to-API requests, for example `https://pocketshop.vercel.app,https://shop.example.com`

Run `npm run seed` against the production MongoDB database once before accepting payments. Configure the shop username and admin credentials securely in the server environment before running it.

The API health endpoint is `/api/health`.

### Product images

Products use `imageUrl` as the preferred image field and also accept the legacy `image` field. Set either to an absolute, publicly accessible `https://` image URL. A local filename such as `image.png`, a relative path, or a URL that requires a login will not be available to Vercel visitors. This project displays externally hosted images; it does not upload image files to Vercel or Render.

### Vercel

Set the Vercel project root directory to `pocketshop` (recommended). The repository root and `pocketshop/client` also include a matching API function and build configuration. If using `pocketshop/client`, enable **Include files outside the root directory in the Build Step** so the function can import the server code.

The Vercel function runs the Express API directly and connects to MongoDB Atlas; it does not depend on a separate Render service. Configure these variables in Vercel for Production and any Preview environments:

```text
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster-host>/pocketshop?retryWrites=true&w=majority
JWT_SECRET=<a-long-random-secret>
```

Keep these values private. In MongoDB Atlas, allow network access for the Vercel deployment. Leave `VITE_API_URL` unset or set it to `/api/v1` so the browser uses the same Vercel domain. Redeploy after setting the variables. Vercel rewrites all `/api/*` requests to the shared function so nested Express routes are handled correctly.

Verify the deployment by opening `/api/health` and `/api/v1/products` on the Vercel domain. Without `MONGODB_URI`, the API returns HTTP 503 with a configuration message; after configuring the database, health should return HTTP 200 and products should return the product list:

- The Vercel API should return `{"success":true,"message":"API is running"}`.
- `/api/v1/products` should return the product list.
