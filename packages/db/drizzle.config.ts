import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env" });
const url = process.env.DB_URL;
const authToken = process.env.DB_AUTH_TOKEN;

if (!url || !authToken) {
	throw new Error("Missing DB_URL or DB_AUTH_TOKEN env vars");
}

export default defineConfig({
	schema: "./src/schema/",
	out: "./migrations",
	dialect: "turso",
	dbCredentials: {
		url,
		authToken,
	},
});
