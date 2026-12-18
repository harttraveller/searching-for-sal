// What stage of building is the page at? A read-only peek through the DevTools port.
const port = process.argv[2] || '9335';
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = list.find((p) => p.type === 'page' && /review|test|index/.test(p.url));
if (!page) { console.log('no page'); process.exit(0); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
const t = setTimeout(() => { console.log('no answer in 25 s (the page is busy)'); process.exit(0); }, 25000);
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: process.argv[3] || "JSON.stringify({stage: document.querySelector('#loading small')?.textContent ?? 'loaded', errors: (window.__claudeErrors||[]).slice(0,3)})", returnByValue: true } }));
ws.onmessage = (m) => { const r = JSON.parse(m.data); if (r.id === 1) { console.log(r.result?.result?.value ?? JSON.stringify(r).slice(0, 400)); clearTimeout(t); ws.close(); process.exit(0); } };
