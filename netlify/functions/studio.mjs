import { getConnectionString } from "@netlify/database";
import pg from "pg";
import invitations from "../../src/invitations.mjs";

let pool;
function query(sql, parameters) {
  pool ??= new pg.Pool({ connectionString: getConnectionString(), max: 2 });
  return pool.query(sql, parameters);
}

export default async function handler(request) {
  return invitations.fetch(request, { query, PAYMENT_URL: process.env.PAYMENT_URL });
}

export const config = {
  path: [
    "/studio", "/studio/*", "/guest/*",
    "/signin", "/signin/", "/account", "/account/",
    "/wedding", "/wedding/*", "/create", "/create/",
    "/logo/make", "/logo/make/", "/video", "/video/", "/video/make", "/video/make/",
    "/api/*",
  ],
};
