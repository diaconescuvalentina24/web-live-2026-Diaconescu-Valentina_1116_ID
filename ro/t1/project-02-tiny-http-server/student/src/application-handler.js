import { readJsonBody, sendJson } from './http-utils.js';

export async function handleApplicationRequest(request, response, url) {
  if (request.method === 'GET' && url.pathname === '/api/greetings') {
    const name = url.searchParams.get('name')?.trim();
    if (!name) {
      sendJson(response, 400, { error: 'name_required' });
      return true;
    }

    sendJson(response, 200, { message: `Hello, ${name}!`, source: 'query' });
    return true;
  }

  const greetingPrefix = '/api/greetings/';
  if (request.method === 'GET' && url.pathname.startsWith(greetingPrefix)) {
    var name = '';
    
    try {
    const parts = request.url.split("/");
    if (!parts) {
      sendJson(response, 400, { error: 'name_required' });
      return false;
    }
    if (parts.length > 4) {
      sendJson(response, 404, { error: 'not_found' });
      return false;
    }
     name = decodeURI(request.url.split("/")[3]).trim();

     if (!name) {
      sendJson(response, 400, { error: 'name_required' });
      return false;
     }
    } catch (e) {
      console.log('errr', e);
    }

    sendJson(response, 200, { message: `Hello, ${name}!`, source: 'path' });
    return true;
    // TODO: handle GET /api/greetings/<name> by decoding the final path
    // segment, trimming it, and returning the documented JSON response.
  }

  if (request.method === 'POST' && url.pathname === '/api/echo') {
    const mediaType = request.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
    if (mediaType !== 'application/json') {
      sendJson(response, 415, { error: 'json_required' });
      return true;
    }

    try {
      const body = await readJsonBody(request);
      sendJson(response, 201, body, { 'x-echoed-method': 'POST' });
    } catch {
      sendJson(response, 400, { error: 'invalid_json' });
    }
    return true;
  }

  return false;
}
