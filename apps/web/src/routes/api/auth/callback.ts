import { createClient } from "@openauthjs/openauth/client";
import { subjects } from "@repo/subjects";
import { createFileRoute } from "@tanstack/react-router";
import { useAppSession } from "@/lib/session";

export const Route = createFileRoute("/api/auth/callback")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				const client = createClient({
					clientID: "web",
					issuer: "http://localhost:8788",
				});

				const reqUrl = new URL(request.url);
				const code = reqUrl.searchParams.get("code");
				if (!code) return new Response("Missing code", { status: 400 });

				// must match authorize() exactly
				const redirectURI = `${reqUrl.origin}/api/auth/callback`;

				const exchange = await client.exchange(code, redirectURI);
				if (exchange.err) {
					return new Response(`Exchange error: ${exchange.err.message}`, {
						status: 500,
					});
				}

				const { access, refresh } = exchange.tokens;

				const verified = await client.verify(
					subjects,
					access,
					refresh ? { refresh } : undefined,
				);
				if (verified.err) return new Response("Verify error", { status: 401 });

				// ✅ create app session (cookie)
				// biome-ignore lint/correctness/useHookAtTopLevel: Not a real hook
				const session = await useAppSession();
				await session.update({
					userId: verified.subject.properties.id, // depends on your subject shape
					email: verified.subject.properties.email,
					access,
					refresh,
				});

				return new Response(null, {
					status: 302,
					headers: { Location: "/" },
				});
			},
		},
	},
});
