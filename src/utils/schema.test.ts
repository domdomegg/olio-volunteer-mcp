import {describe, it, expect} from 'vitest';
import {z} from 'zod';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {strictSchemaWithAliases} from './schema.js';

describe('strictSchemaWithAliases', () => {
	it('advertises canonical parameters through tools/list', async () => {
		const server = new McpServer({name: 'test', version: '1.0.0'});
		server.registerTool('example', {
			inputSchema: strictSchemaWithAliases({path: z.string()}, {file: 'path'}),
		}, async () => ({content: []}));

		const client = new Client({name: 'test', version: '1.0.0'});
		const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
		await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

		const {tools} = await client.listTools();
		expect(tools[0]?.inputSchema).toMatchObject({
			properties: {path: {type: 'string'}},
			required: ['path'],
			additionalProperties: false,
		});

		await client.close();
	});
});
