import { relations, sql } from "drizzle-orm";
import {
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { prefixedId } from "../prefix";
import { providers } from "./provider.schema";
import { tasks } from "./tasks.schema";

/**
 * Represents an authenticated user in Gratitude List.
 */
export const users = sqliteTable(
	"users",
	{
		id: text("id").primaryKey().notNull().$defaultFn(prefixedId("usr")),
		email: text("email").notNull(),
		name: text("name"),
		avatarUrl: text("avatar_url"),
		// googleSubject: text("google_sub"),
		createdAt: integer("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
		updatedAt: integer("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
	},
	(table) => [
		uniqueIndex("users_email_unique_idx").on(table.email),
		// uniqueIndex("users_google_sub_unique_idx").on(table.googleSubject),
	],
);

export const usersRelations = relations(users, ({ many }) => ({
	providers: many(providers),
	tasks: many(tasks),
}));
