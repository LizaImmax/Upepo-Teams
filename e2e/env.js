// Shared settings for the end-to-end suites. Override with environment variables.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE = process.env.E2E_BASE_URL || 'http://localhost:3000';
const SHOTS = (process.env.E2E_SHOTS_DIR || path.join(__dirname, 'screenshots')) + '/';
const MOCK_DIR = process.env.MOCK_DIR || path.join(os.tmpdir(), 'upepo-mock-claude');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(MOCK_DIR, { recursive: true });

// psql connection: E2E_PSQL is the argument list, e.g. "-h /tmp -p 5433 -U postgres -d upepo"
// or a URL in DATABASE_URL (CI).
const PSQL = process.env.E2E_PSQL || JSON.stringify((process.env.DATABASE_URL || '').split('?')[0]);
const sql = (q) => execSync(`psql ${PSQL} -tAc ${JSON.stringify(q)}`).toString().trim();

module.exports = { BASE, SHOTS, MOCK_DIR, sql };
