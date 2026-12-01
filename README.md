# RAY BUZZ — Premium Digital Subscription Store

The React storefront and owner dashboard use one Express API. The original catalog contains 21 BDT-priced plans in five categories. Customers choose a plan and contact Rayhan directly. WhatsApp includes the plan name, duration and price in the message. The other contact buttons use the owner's existing Facebook profile and Telegram links.

## Run on Windows

Use Node.js 22.12 or later in the 22.x series, or Node.js 24. Extract the ZIP and open a terminal in the folder containing this README.

1. Install the locked dependencies with `npm run install:all`.
2. In PowerShell, run `Copy-Item server/.env.example server/.env`. Alternatively, copy the file in Explorer and name the copy `.env`.
3. In `server/.env`, set your own `ADMIN_PASSWORD` and `ADMIN_TOKEN_SECRET`. To generate a random signing secret, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
4. Run `npm start` and open **http://localhost:5000**. The ZIP includes the tested frontend build. The owner dashboard is at **http://localhost:5000/admin**.

On macOS or Linux, use `cp server/.env.example server/.env` for step 2. Restart the server after editing its environment file. The public storefront and built-in assistant work before the owner account is configured.

## Continue development

| Command from project root | Purpose |
| --- | --- |
| `npm run dev` | Start Express and the Vite development server. Open http://localhost:5173. |
| `npm run build` | Rebuild the frontend into `client/dist` after editing client or shared code. |
| `npm start` | Serve the compiled app and API together. |
| `npm test` | Check the seed catalog and run isolated API and persistence tests. |

The development server and preview proxy use the API port configured in `server/.env` (default 5000). When hosting the frontend and API on separate origins, set `VITE_API_BASE_URL` at build time and include the frontend origin in the server's `CLIENT_ORIGINS`.

## Catalog storage

- **JSON is the default.** The first start creates `server/data/products.json` and `server/data/categories.json`. If continuing from a local installation with owner edits, put its two files there before starting. Use a persistent disk and a single API process in this mode. An absolute `DATA_DIR` selects another directory.
- **MongoDB is optional.** Set `MONGODB_URI` to a connection string with a database name, for example `mongodb://127.0.0.1:27017/raybuzz`. On its first start with that database, the API initializes the `catalog` collection from the existing JSON lists or the shared seed. Subsequent starts use the stored MongoDB catalog. Stop edits while switching from JSON to MongoDB. Later MongoDB edits are stored in that database.
- **Resetting.** The existing `npm run seed` command **overwrites owner edits** in the configured store with the 21 original plans and five categories. Back up your catalog and stop the API before using it. Ordinary startup preserves existing data.
- Hidden products disappear from the customer API, cards and assistant. Hiding a category removes it from navigation while its individually visible plans remain in **All plans**, as specified by the existing editor. Move or delete all associated products before deleting a category.

## Chat and contacts

The FreeModel integration uses the server-side `FREEMODEL_API_KEY`, `FREEMODEL_BASE_URL` and `FREEMODEL_MODEL` settings. The base URL and model in the example are inherited from the original project. Use a model enabled for your provider account. When the key is missing, the provider times out or it returns an error, the API uses the built-in catalog assistant. Common Bangla and English questions work with the built-in assistant.

Contact details are maintained in `shared/site.js`. Product handoff messages come from `shared/order.js`. The owner confirms availability, payment arrangements and fulfillment in chat.

## Verification and limits

The updated source was built and checked with Node.js 24. Tests used temporary data and separate owner credentials.

| Area | Checks |
| --- | --- |
| Storefront | Development proxy and production build, plan counts, search, category filters, price sorting, FAQ deep links, mobile navigation, empty results and offline fallback |
| Owner dashboard | Browser login/logout, category and product creation, price edits, visibility changes, protected category deletion and confirmed deletion |
| API and persistence | Seed integrity, owner-only routes, validation, simultaneous edits, restart persistence, empty catalogs and corrupt JSON handling |
| MongoDB | Local MongoDB 7.0 server, CRUD, concurrent edits, one-time JSON import and restarts |
| Assistant | Catalog replies, price and ordering suggestions, provider request format and history filtering, success, timeout, malformed responses and rate limiting |

The browser checks used desktop Chromium and a 390-pixel mobile viewport. WhatsApp message text and the destinations of all three links were checked locally. Actual account reachability, message delivery, live FreeModel credentials/model access and production hosting were outside these tests.

To include MongoDB in `npm test`, set `RAYBUZZ_TEST_MONGO_URI` to a local MongoDB server. The suite creates and removes randomly named test databases there. By default those MongoDB cases are skipped. The provider tests use a local HTTP test service and need no external API key.

The upload contained source files, shared content, example configuration and a catalog verifier. These defined the scope of the continuation. Private environment values, installed dependencies and test databases are excluded from this distribution.
