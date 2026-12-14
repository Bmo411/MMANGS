import { config } from "dotenv";
import { createStore } from "./store.js";
import { createApp } from "./app.js";
config({ path: [".env", "../.env"] });
const store = createStore();
await store.ready();
const app = createApp(store);
const port = Number(process.env.PORT || 8791);
const server = app.listen(port, "0.0.0.0", () =>
  console.log(`Posada Fight Club running on port ${port}`),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
