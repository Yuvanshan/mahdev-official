import type { IncomingMessage, ServerResponse } from 'node:http';
import llmsHandler from '../backend/api/handlers/llms.js';

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  llmsHandler(req, res);
}
