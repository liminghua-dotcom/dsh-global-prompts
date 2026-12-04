import { LIMITS, PromptError } from './core.js';

export const API_PATH = '/_dsh/global-prompts';
export const SESSION_API_PATH = '/_dsh/global-prompts/session';
const MAX_REQUEST_BYTES = 2 * 1024 * 1024;

function json(response, status, value) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error); else resolve(value);
    };
    const timer = setTimeout(() => finish(new PromptError('TIMEOUT', 'Request body timed out.', 408)), 15000);
    request.on('data', chunk => {
      if (settled) return;
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buffer.length;
      if (bytes > MAX_REQUEST_BYTES) {
        finish(new PromptError('TOO_LARGE', 'The request body is too large.', 413));
        return;
      }
      chunks.push(buffer);
    });
    request.once('error', error => finish(error));
    request.once('aborted', () => finish(new PromptError('ABORTED', 'The request was interrupted.', 400)));
    request.once('end', () => {
      if (settled) return;
      try {
        const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
        finish(null, JSON.parse(decoded));
      } catch {
        finish(new PromptError('INVALID_JSON', 'A UTF-8 JSON request is required.', 400));
      }
    });
  });
}

/**
 * Reuse the Host's authenticated browser admission; no standalone token or CORS surface.
 * @param service - the shared Host service both the settings page and the model tool call.
 * @param connection - native Connection admission.
 * @param options - optional read-only Harness assembly and per-Session inspection.
 */
export function createHttpHandler(service, connection, options = {}) {
  return async (request, response) => {
    try {
      const admission = connection.admit(request);
      if ('rejection' in admission) {
        json(response, admission.rejection, { ok: false, error: { code: 'UNAUTHORIZED', message: 'Sign in to the DSH page before using global prompts.' } });
        return;
      }
      if (admission.peer.principal.kind !== 'owner') {
        json(response, 403, { ok: false, error: { code: 'OWNER_ONLY', message: 'Global prompt settings require the profile owner.' } });
        return;
      }
      const sessionQuery = options.session === undefined ? undefined : sessionQueryOf(request);
      if (request.method === 'GET') {
        const listed = await service.dispatch({ action: 'list' });
        const harness = options.harness === undefined ? undefined : await options.harness();
        const session = sessionQuery === undefined || options.session === undefined
          ? undefined
          : await options.session(sessionQuery);
        json(response, 200, {
          ok: true, state: listed.state, workspaces: listed.workspaces ?? [],
          ...(harness === undefined ? {} : { harness }),
          ...(session === undefined ? {} : { session }),
          writable: service.writable(), scope: 'profile', limits: LIMITS,
        });
        return;
      }
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'GET, POST');
        json(response, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET or POST.' } });
        return;
      }
      if (request.headers['x-dsh-global-prompts'] !== '1') throw new PromptError('INVALID_REQUEST', 'The global prompt action header is required.', 403);
      if (!/^application\/json(?:;|$)/iu.test(request.headers['content-type'] ?? '')) throw new PromptError('INVALID_CONTENT_TYPE', 'Content-Type must be application/json.', 415);
      const result = await service.dispatch(await readJson(request));
      json(response, 200, result);
    } catch (error) {
      const known = error instanceof PromptError;
      json(response, known ? error.status : 500, {
        ok: false,
        error: { code: known ? error.code : 'SAVE_FAILED', message: error instanceof Error ? error.message : String(error) },
        ...(known && error.code === 'CONFLICT' ? { state: service.snapshot() } : {}),
      });
    }
  };
}

/** The Session a per-Session read addresses; absent on the profile endpoint. */
function sessionQueryOf(request) {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const id = url.searchParams.get('sessionId');
  if (id === null || id.trim() === '') return undefined;
  return { sessionId: id };
}

