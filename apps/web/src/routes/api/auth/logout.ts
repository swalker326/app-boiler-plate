import { createFileRoute } from "@tanstack/react-router";
import { useAppSession } from "@/lib/session";

export const Route = createFileRoute("/api/auth/logout")({
	server: {
		handlers: {
			POST: async () => {
				const session = await useAppSession();

				// Clears the session and schedules Set-Cookie with an expired value
				await session.clear();

				return new Response(null, {
					status: 302,
					headers: {
						Location: "/",
					},
				});
			},
		},
	},
});
