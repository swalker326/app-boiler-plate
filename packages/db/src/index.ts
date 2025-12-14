import { drizzle } from "drizzle-orm/libsql";

import * as schema from "./schema";

// D1 Adapter
// export const createDb = (db: D1Database) => {
// 	return drizzle(db, { schema });
// };

export const createDb = ({
	url,
	authToken,
}: {
	url: string;
	authToken: string;
}) => {
	return drizzle({
		schema,
		connection: {
			url,
			authToken,
		},
	});
};

export type DB = ReturnType<typeof createDb>;
export * from "drizzle-orm";
export * from "./schema";
