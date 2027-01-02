import {z, type ZodRawShape, type ZodType} from 'zod';

type AliasMap = Record<string, string>;

/**
 * Strict Zod object that:
 * 1. Accepts aliased parameter names (e.g. `id` -> `collection_id`).
 * 2. Rejects any unknown parameters after alias resolution.
 */
export function strictSchemaWithAliases<T extends ZodRawShape>(
	shape: T,
	aliases: AliasMap = {},
): ZodType<any> {
	const objectSchema = z.object(shape).strict();

	const effectsSchema = z.preprocess((args: unknown) => {
		if (typeof args !== 'object' || args === null) {
			return args;
		}

		const input = args as Record<string, unknown>;
		const result: Record<string, unknown> = {};

		for (const key of Object.keys(input)) {
			const canonicalKey = aliases[key] ?? key;
			if (!(canonicalKey in result)) {
				result[canonicalKey] = input[key];
			}
		}

		return result;
	}, objectSchema);

	// Expose the inner shape on the def so the MCP SDK's normalizeObjectSchema recognises this as
	// an object schema. Without this, tools silently advertise an empty JSON schema (no parameters).
	Object.assign(effectsSchema.def, {shape: objectSchema.shape});

	return effectsSchema;
}
