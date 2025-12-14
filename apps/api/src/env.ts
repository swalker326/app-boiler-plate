/* eslint-disable node/no-process-env */

import path from "node:path";
import { config } from "dotenv";
import { expand } from "dotenv-expand";
import { z } from "zod";

expand(
	config({
		path: path.resolve(
			process.cwd(),
			process.env.NODE_ENV === "test" ? ".env.test" : ".env",
		),
	}),
);

const EnvSchema = z
	.object({
		NODE_ENV: z.string().default("development"),
		PORT: z.coerce.number().default(9999),
		LOG_LEVEL: z.enum([
			"fatal",
			"error",
			"warn",
			"info",
			"debug",
			"trace",
			"silent",
		]),
		DB_URL: z.url(),
		DB_AUTH_TOKEN: z.string(),
	})
	.superRefine((input, ctx) => {
		if (input.NODE_ENV === "production" && !input.DB_AUTH_TOKEN) {
			ctx.addIssue({
				code: z.ZodIssueCode.invalid_type,
				expected: "string",
				received: "undefined",
				path: ["DATABASE_AUTH_TOKEN"],
				message: "Must be set when NODE_ENV is 'production'",
			});
		}
	});

export type Environment = z.infer<typeof EnvSchema>;

export function parseEnv(data: unknown) {
	const { data: env, error } = EnvSchema.safeParse(data);

	if (error) {
		const errorMessage = `❌ Invalid env - ${Object.entries(
			error.flatten().fieldErrors,
		)
			.map(([key, errors]) => `${key}: ${errors.join(",")}`)
			.join(" | ")}`;
		throw new Error(errorMessage);
	}

	return env;
}
