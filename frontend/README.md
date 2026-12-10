# TerraLedger frontend

React, TypeScript, Vite and Tailwind frontend for the professional workspace and public verification portal.

From the repository root, start the frontend and backend stack with Docker:

```sh
docker compose up --build
```

Open http://localhost:5173. The frontend container serves the built app and proxies `/api` to the backend, so browser requests use the same origin. The blockchain service runs separately; see the repository README for its setup.

For frontend development outside Docker:

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and start the backend as described in the repository README. The demo login is `notary@terraledger.test` / `ChangeMe123!`. Set `VITE_API_URL` in a local `.env` to override the default `http://localhost:8000`. Run `npm run build` and `npm test` for checks.

For a phone to scan a report QR with Docker, set `PUBLIC_BASE_URL=http://<your-computer-LAN-IP>:5173` in a root `.env` file, then recreate the backend with `docker compose up -d --force-recreate backend`. The phone must be on the same network and able to reach port 5173. The frontend proxy keeps API requests on that same address; no phone-specific API URL or CORS change is needed. For Vite outside Docker, set `VITE_API_URL` to a backend URL reachable from the phone and include the frontend origin in `CORS_ORIGINS`. Use fictional or authorised files from `sample-data/`.

The report creation response contains the link only once. The backend does not list reports, so save the link when generated and revoke the current report before leaving its case page if needed. Login is persisted in browser local storage; use logout on shared devices.
