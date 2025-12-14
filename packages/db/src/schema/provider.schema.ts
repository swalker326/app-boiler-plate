import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { prefixedId } from "../prefix";
import { users } from "./user.schema";

/**
 * Represents an authenticated user in Gratitude List.
 */
export const providers = sqliteTable("providers", {
	id: text("id").primaryKey().notNull().$defaultFn(prefixedId("pro")),
	name: text("name"),
	providerRawData: text("provider_data").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),

	createdAt: integer("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
	updatedAt: integer("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const providerRelations = relations(providers, ({ one }) => ({
	user: one(users, {
		fields: [providers.userId],
		references: [users.id],
	}),
}));
