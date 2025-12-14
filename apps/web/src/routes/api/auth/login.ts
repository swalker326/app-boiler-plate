import { createClient } from "@openauthjs/openauth/client";
import { createFileRoute } from "@tanstack/react-router";
import { getRequest } from "@tanstack/react-start/server";

export const Route = createFileRoute("/api/auth/login")({
	server: {
		handlers: {
			GET: async () => {
				const client = createClient({
					clientID: "web",
					issuer: "http://localhost:8788",
				});
				const req = getRequest();
				const url = new URL(req.url);
				const protocol = url.protocol;
				const host = url.host;
				const redirectURI = `${protocol}//${host}/api/auth/callback`;
				const { url: responseUrl } = await client.authorize(
					redirectURI,
					"code",
				);
				return new Response(null, {
					status: 302,
					headers: {
						Location: responseUrl,
					},
				});
			},
		},
	},
});
