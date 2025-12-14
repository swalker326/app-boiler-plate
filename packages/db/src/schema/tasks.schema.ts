import { relations } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { prefixedId } from "../prefix";
import { users } from "./user.schema";

export const tasks = sqliteTable("tasks", {
	id: text().primaryKey().$default(prefixedId("task")),
	name: text().notNull(),
	done: integer({ mode: "boolean" }).notNull().default(false),
	userId: text().notNull(),
	createdAt: integer({ mode: "timestamp" }).$defaultFn(() => new Date()),
	updatedAt: integer({ mode: "timestamp" })
		.$defaultFn(() => new Date())
		.$onUpdate(() => new Date()),
});

export const tasksRelations = relations(tasks, ({ one }) => ({
	user: one(users, {
		fields: [tasks.userId],
		references: [users.id],
	}),
}));

export const selectTasksSchema = createSelectSchema(tasks);

export const insertTasksSchema = createInsertSchema(tasks, {
	name: (field) => field.min(1).max(500),
})
	.required({
		done: true,
	})
	.omit({
		id: true,
		createdAt: true,
		updatedAt: true,
	});

export const patchTasksSchema = insertTasksSchema.partial();
