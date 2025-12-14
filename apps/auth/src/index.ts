import { issuer } from "@openauthjs/openauth";
import { GithubProvider } from "@openauthjs/openauth/provider/github";
import { CloudflareStorage } from "@openauthjs/openauth/storage/cloudflare";
import { createDb, schema } from "@repo/db";
import { subjects } from "@repo/subjects";
import { GithubUserSchema } from "./schemas/github";

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext) {
		const db = createDb(env.APP_DB);
		if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
			console.error("Missing required environment variables");
			return new Response(
				"Configuration error: Missing required environment variables",
				{
					status: 500,
				},
			);
		}

		if (!env.nexiisAuthKV) {
			return new Response("KV namespace not configured", { status: 500 });
		}

		return issuer({
			storage: CloudflareStorage({
				//@ts-expect-error TODO: why is this not working?
				namespace: env.nexiisAuthKV,
			}),
			allow: async (input) => {
				// Allow localhost redirects for development and CLI tools
				if (input.redirectURI.includes("localhost")) {
					return true;
				}

				// Allow production app redirects
				const allowedPatterns = [
					/^https:\/\/app\.nexiis\.dev\?callback=auth&redirect=\/org$/,
					/^https:\/\/nexiis-[a-zA-Z0-9-]+-swalker326s-projects\.vercel\.app\/\?callback=auth&redirect=\/org$/,
				];

				return allowedPatterns.some((pattern) =>
					pattern.test(input.redirectURI),
				);
			},
			subjects,
			providers: {
				// password: PasswordProvider(
				// 	PasswordUI({
				// 		sendCode: async (email, code) => {
				// 			console.log(email, code);
				// 		},
				// 	}),
				// ),
				github: GithubProvider({
					clientID: env.GITHUB_CLIENT_ID,
					clientSecret: env.GITHUB_CLIENT_SECRET,
					scopes: ["user", "repo"],
					query: {},
				}),
			},
			success: async (ctx, value) => {
				console.log("Auth success handler - context:", ctx);
				console.log("Auth success handler - value:", value);
				switch (value.provider) {
					// case "github": {
					// 	let user = await db.query.users.findFirst({
					// 		where: (users, { eq }) => eq(users.email, value.email),
					// 		columns: {
					// 			id: true,
					// 			email: true,
					// 			createdAt: true,
					// 		},
					// 	});
					// 	if (!user) {
					// 		[user] = await db
					// 			.insert(schema.users)
					// 			.values({
					// 				avatar: "",
					// 				email: value.email,
					// 			})
					// 			.returning({
					// 				id: schema.users.id,
					// 				email: schema.users.email,
					// 				createdAt: schema.users.createdAt,
					// 			});
					// 		await createDefaultOrganization(user.id, db);
					// 	}
					// 	return ctx.subject("user", {
					// 		id: user.id,
					// 	});
					// }
					case "github": {
						const { access } = value.tokenset;
						const responseJSON = await fetch("https://api.github.com/user", {
							headers: {
								"User-Agent": "Nuntiia",
								Authorization: `Bearer ${access}`,
							},
						}).then((res) => res.json());
						const githubUser = GithubUserSchema.parse(responseJSON);
						const githubUserOrLogin = githubUser.email ?? githubUser.login;

						const user = await db.query.users.findFirst({
							where: (users, { eq }) => eq(users.email, githubUserOrLogin),
							with: {
								providers: true,
							},
						});

						if (!user) {
							const [newUser] = await db
								.insert(schema.users)
								.values({
									email: githubUserOrLogin,
								})
								.returning({
									id: schema.users.id,
									email: schema.users.email,
									createdAt: schema.users.createdAt,
								});
							await db.insert(schema.providers).values({
								userId: newUser.id,
								providerId: githubUser.id.toString(),
								providerRawData: JSON.stringify(githubUser),
								name: "github",
							});
							return ctx.subject("user", {
								id: newUser.id,
							});
						}
						return ctx.subject("user", {
							id: user ? user.id : "",
						});
					}
					default: {
						throw new Error("Unknown provider");
					}
				}
			},
		}).fetch(request, env, ctx);
	},
};
