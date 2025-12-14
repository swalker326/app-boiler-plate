import { env } from "cloudflare:workers";
import { useSession } from "@tanstack/react-start/server";

type SessionData = {
	userId?: string;
	email?: string;
	role?: string;
	access?: string;
	refresh?: string;
};

export function useAppSession() {
	const sessionSecret = env.SESSION_SECRET;

	if (!sessionSecret || sessionSecret.length < 32) {
		throw new Error(
			"SESSION_SECRET must be set and at least 32 characters long",
		);
	}
	return useSession<SessionData>({
		// Session configuration
		name: "app-session",
		password: sessionSecret, // At least 32 characters
		// Optional: customize cookie settings
		cookie: {
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			httpOnly: true,
		},
	});
}
