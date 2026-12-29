// Serves the film in byte ranges. Cloudflare's static files answer a Range request with the whole
// file, and Safari on iPhone and Mac will not play a video unless the server can send parts of it.
export async function onRequest({ request, env }) {
  const headers = new Headers(request.headers);
  const range = headers.get('Range');
  headers.delete('Range');
  headers.delete('If-Range');
  const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method === 'HEAD' ? 'HEAD' : 'GET', headers }));
  const out = new Headers(res.headers);
  out.set('Accept-Ranges', 'bytes');
  if (!range || res.status !== 200 || request.method !== 'GET') {
    return new Response(res.body, { status: res.status, headers: out });
  }
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start, end;
  if (!m || (m[1] === '' && m[2] === '')) { start = 0; end = size - 1; }
  else if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  out.set('Content-Range', `bytes ${start}-${end}/${size}`);
  out.set('Content-Length', String(end - start + 1));
  out.delete('Content-Encoding');
  return new Response(buf.slice(start, end + 1), { status: 206, headers: out });
}
