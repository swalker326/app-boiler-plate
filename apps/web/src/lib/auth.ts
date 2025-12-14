import { createServerFn } from "@tanstack/react-start";
import { useAppSession } from "./session";

// Get current user
export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await useAppSession();
		const userId = session.data.userId;

		if (!userId) {
			return null;
		}
		return { id: session.data.userId, email: session.data.email };
	},
);
