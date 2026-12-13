// Fake external services for the end-to-end suites, on one port (default 4010):
//   POST /v1/messages  Anthropic Messages API. Mode from $MOCK_DIR/mode: ok | refusal | ratelimit | badkey
//   POST /emails       Resend. Each email is appended to $MOCK_DIR/emails.jsonl
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os');
const dir = process.env.MOCK_DIR || path.join(os.tmpdir(), 'upepo-mock-claude');
fs.mkdirSync(dir, { recursive: true });
http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const send = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json', 'request-id': 'req_test' }); res.end(JSON.stringify(obj)); };
    if (req.url.startsWith('/emails')) {
      fs.appendFileSync(path.join(dir, 'emails.jsonl'), JSON.stringify({ headers: req.headers, body: JSON.parse(body || '{}') }) + '\n');
      return send(200, { id: 'email_test' });
    }
    fs.writeFileSync(path.join(dir, 'last.json'), JSON.stringify({ url: req.url, headers: req.headers, body: JSON.parse(body || '{}') }, null, 2));
    const mode = fs.existsSync(path.join(dir, 'mode')) ? fs.readFileSync(path.join(dir, 'mode'), 'utf8').trim() : 'ok';
    if (mode === 'ratelimit') return send(429, { type: 'error', error: { type: 'rate_limit_error', message: 'slow down' } });
    if (mode === 'badkey') return send(401, { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } });
    const refusal = mode === 'refusal';
    send(200, {
      id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-opus-5-5',
      content: refusal ? [] : [{ type: 'text', text: 'The team is stuck on the SMS gateway but keen.\n- Blocked on an API key for two weeks\n- Zawadi is carrying most of the work\nSuggestion: help them get the sandbox key this week.' }],
      stop_reason: refusal ? 'refusal' : 'end_turn', stop_sequence: null,
      stop_details: refusal ? { type: 'refusal', category: null, explanation: null } : null,
      usage: { input_tokens: 400, output_tokens: 60 },
    });
  });
}).listen(Number(process.env.MOCK_PORT || 4010), () => console.log('mock services on', process.env.MOCK_PORT || 4010));
