import { createClient } from "@openauthjs/openauth/client";
import { subjects } from "@repo/subjects";
import { createMiddleware } from "hono/factory";
import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

const client = createClient({
	clientID: "api-client",
	issuer: "http://localhost:8788",
});

export const openAuthMiddleware = createMiddleware(async (c, next) => {
	// Skip auth for public endpoints that don't need authentication
	if (
		c.req.path === "/" ||
		c.req.path === "/docs" ||
		c.req.path === "/reference"
	) {
		return next();
	}
	try {
		const token = c.req.header("Authorization")?.replace("Bearer ", "");
		if (!token) {
			return c.json({ error: "Unauthorized" }, 401);
		}

		const user = await client.verify(subjects, token);

		if (!user) {
			return c.json({ error: "Invalid token" }, 401);
		}
		if (!user.err) {
			c.set("user", user);
		}
		await next();
	} catch (error) {
		console.error("OpenAuth middleware error:", error);
		return c.json(
			{ error: HttpStatusPhrases.UNPROCESSABLE_ENTITY },
			HttpStatusCodes.UNPROCESSABLE_ENTITY,
		);
	}
});
