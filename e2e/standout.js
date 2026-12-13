const { chromium, request } = require('playwright');
const crypto = require('crypto');
const { execSync } = require('child_process');
const { BASE, SHOTS, sql, MOCK_DIR } = require('./env');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗', m); } };

async function login(browser, email, password = 'password123') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) page.errors.push(m.text()); });
  await page.goto(BASE + '/auth/signin');
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('form button[type=submit]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
  return page;
}
const api = async (page, path, method = 'GET', data) => {
  const r = await page.request.fetch(BASE + path, { method, data, headers: data ? { 'content-type': 'application/json' } : undefined });
  let body = {}; try { body = await r.json(); } catch {}
  return { status: r.status(), body };
};

(async () => {
  const browser = await chromium.launch();
  const s = Date.now();
  // Reset state left by earlier runs of this script.
  sql(`update "MentorSession" set status='cancelled' where status in ('requested','scheduled') and "mentorId"=(select id from "User" where email='amani.mentor@example.com')`);
  sql(`delete from "PortfolioProject" where "userId"=(select id from "User" where email='zawadi@example.com')`);

  console.log('Public pages');
  const anon = await browser.newPage();
  for (const p of ['/briefs', '/demo-day']) ok((await anon.goto(BASE + p)).status() === 200, `${p} → 200`);
  ok((await anon.goto(BASE + '/u/nobody-here')).status() === 404, '/u/unknown → 404');
  ok((await anon.goto(BASE + '/notifications')) && anon.url().includes('/auth/signin'), '/notifications needs sign-in');
  const logo = await (await request.newContext()).get(BASE + '/logo-96.png');
  ok(logo.ok() && (await logo.body()).length < 20000, 'navbar logo is under 20 KB (was 1.3 MB)');

  console.log('Setup: organisation, brief, team');
  const admin = await login(browser, 'admin@example.com');
  const org = await browser.newPage();
  await org.goto(BASE + '/auth/signup');
  const orgEmail = `org${s}@example.com`;
  const signup = await api(org, '/api/auth/signup', 'POST', { name: 'Wanjiru (Shamba Co)', email: orgEmail, password: 'supersecret1' });
  ok(signup.status === 201, 'organisation account created');
  const orgId = sql(`select id from "User" where email='${orgEmail}'`);
  ok((await api(admin, `/api/admin/users/${orgId}`, 'PATCH', { role: 'COMPANY' })).status === 200, 'admin makes it a COMPANY');
  const orgPage = await login(browser, orgEmail, 'supersecret1');
  await orgPage.goto(BASE + '/projects/create?type=COMPANY_SPONSORED');
  ok(await orgPage.locator('h1:has-text("Post a brief")').count() === 1, '"Post a brief" form');
  const brief = await api(orgPage, '/api/projects', 'POST', { title: `Farm price SMS ${s}`, description: 'Send farmers daily market prices by SMS so they sell at the best price.', type: 'COMPANY_SPONSORED', difficulty: 'INTERMEDIATE', companyName: 'Shamba Co', estimatedWeeks: 6, techStack: 'Node.js, Africa\'s Talking' });
  ok(brief.status === 201, 'brief posted');
  const projectId = brief.body.project?.id;
  await anon.goto(BASE + '/briefs');
  ok(await anon.locator(`text=Farm price SMS ${s}`).count() === 1, 'brief listed on /briefs');

  const zawadi = await login(browser, 'zawadi@example.com');
  const teamName = `Shamba Squad ${s}`;
  const t = await api(zawadi, '/api/teams', 'POST', { name: teamName, description: 'Building the farm price SMS service.', projectId, requiredSkills: 'Python, JavaScript, Figma, Payments', preferredTimezone: 'UTC+3', maxMembers: 5 });
  ok(t.status === 201, 'team created on the brief');
  const teamId = t.body.team.id;
  ok((await api(zawadi, `/api/teams/${teamId}/members`, 'POST', { email: 'kofi@example.com', role: 'Designer' })).status === 201, 'Kofi added');
  ok((await api(zawadi, `/api/teams/${teamId}`, 'PUT', { status: 'ACTIVE' })).status === 200, 'team set to active');

  console.log('Matching');
  const test = await login(browser, 'test@example.com');
  await test.goto(BASE + '/teams');
  const sugg = test.locator('section[aria-labelledby=for-you]');
  ok(await sugg.count() === 1, '"Suggested for you" shown');
  ok(await sugg.locator(`text=${teamName}`).count() === 1, 'new team is suggested to a React developer');
  ok(await sugg.locator('text=They still need JavaScript').count() >= 1, 'reason names the missing skill');
  await test.screenshot({ path: SHOTS + 'teams-suggested.png', clip: { x: 0, y: 0, width: 1280, height: 700 } });
  ok((await api(test, `/api/teams/${teamId}/join`, 'POST', { proposedRole: 'Frontend developer', message: 'I know React well and want to learn payments.' })).status === 201, 'Test User applies');
  await test.goto(BASE + '/teams');
  ok(await test.locator(`section[aria-labelledby=for-you] >> text=${teamName}`).count() === 0, 'no longer suggested after applying');
  await zawadi.goto(BASE + `/teams/${teamId}/members`);
  ok(await zawadi.locator('text=Fills a gap: JavaScript').count() === 1, 'lead sees which gap the applicant fills');
  await zawadi.goto(BASE + `/teams/${teamId}`);
  ok(await zawadi.locator('text=Still looking for:').count() === 1, 'team page lists missing skills');

  console.log('Mentor link, session and health alerts');
  const amani = await login(browser, 'amani.mentor@example.com');
  let ms = sql(`select id from "Mentorship" where "mentorId"=(select id from "User" where email='amani.mentor@example.com') and "menteeId"=(select id from "User" where email='zawadi@example.com') and status in ('requested','matched') order by "createdAt" desc limit 1`);
  if (!ms) { ms = (await api(zawadi, '/api/mentorship', 'POST', { mentorId: sql(`select id from "User" where email='amani.mentor@example.com'`), message: 'Please mentor our team.' })).body.mentorship.id; }
  const st = sql(`select status from "Mentorship" where id='${ms}'`);
  if (st === 'requested') ok((await api(amani, `/api/mentorship/${ms}`, 'PUT', { status: 'matched' })).status === 200, 'Amani accepts Zawadi');
  else ok(true, 'Amani already mentors Zawadi');
  const amaniId = sql(`select id from "User" where email='amani.mentor@example.com'`);
  const when = new Date(Date.now() + 23.25 * 36e5 + (s % 25) * 6e4); // avoid clashes between runs
  const sess = await api(zawadi, '/api/sessions', 'POST', { mentorId: amaniId, scheduledAt: when.toISOString(), duration: 30, type: '1-on-1', topic: `Kickoff ${s}`, teamId });
  ok(sess.status === 201, 'team session requested ' + (sess.body.error || ''));
  ok((await api(amani, `/api/sessions/${sess.body.session.id}`, 'PATCH', { status: 'scheduled', meetingUrl: 'https://meet.example.com/abc' })).status === 200, 'Amani confirms');
  await zawadi.goto(BASE + `/teams/${teamId}`);
  ok(await zawadi.locator('text=Team health: On track').count() === 1, 'team health starts green');
  const ci = await api(zawadi, `/api/teams/${teamId}/checkins`, 'POST', { week: 1, accomplishments: 'Set up the SMS gateway sandbox', nextWeekGoals: 'Price scraping', blockers: 'No API key yet', healthStatus: 'red' });
  ok(ci.status === 201, 'red check-in submitted');
  const alerts = sql(`select count(*) from "Notification" where "userId"='${amaniId}' and kind='team_health' and title like '%${teamName}%'`);
  ok(alerts === '1', 'team mentor alerted once when the team turned red');
  await api(zawadi, `/api/teams/${teamId}/checkins`, 'POST', { week: 1, accomplishments: 'Still on the sandbox', nextWeekGoals: 'Price scraping', healthStatus: 'red' });
  ok(sql(`select count(*) from "Notification" where "userId"='${amaniId}' and kind='team_health' and title like '%${teamName}%'`) === '1', 'no repeat alert while still red');
  await amani.goto(BASE + '/dashboard');
  ok(await amani.locator(`text=Teams you mentor`).count() === 1 && await amani.locator(`text=${teamName}`).count() >= 1, 'mentor dashboard lists the team');
  ok(await amani.locator('text=A member says the team needs help').count() >= 1, 'with the reason');
  await amani.goto(BASE + `/teams/${teamId}`);
  ok(await amani.locator('text=Team health: Needs help').count() === 1, 'mentor sees health panel on team page');
  ok(await anon.goto(BASE + `/teams/${teamId}`) && await anon.locator('text=Team health').count() === 0, 'visitors do not see team health');

  console.log('Endorsements');
  const zawadiId = sql(`select id from "User" where email='zawadi@example.com'`);
  const kofiId = sql(`select id from "User" where email='kofi@example.com'`);
  await amani.screenshot({ path: SHOTS + 'team-mentor.png', fullPage: true });
  ok(await amani.locator('text=Sign off a member').count() === 1, 'sign-off form shown to the mentor');
  const e1 = await api(amani, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'mentor', subjectId: zawadiId, role: 'Team Lead', statement: 'Zawadi kept the team on track and owned the SMS gateway integration.' });
  ok(e1.status === 201, 'mentor signs off Zawadi');
  const e1b = await api(amani, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'mentor', subjectId: zawadiId, role: 'Team Lead & backend', statement: 'Zawadi kept the team on track and owned the SMS gateway integration end to end.' });
  ok(e1b.status === 200 && sql(`select count(*) from "Endorsement" where "teamId"='${teamId}'`) === '1', 'second sign-off updates instead of duplicating');
  const lindiwe = await login(browser, 'lindiwe.mentor@example.com');
  ok((await api(lindiwe, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'mentor', subjectId: kofiId, role: 'Designer', statement: 'I never worked with this team but here is praise.' })).status === 403, 'unrelated mentor cannot sign off');
  ok((await api(zawadi, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'mentor', subjectId: kofiId, role: 'Designer', statement: 'Members cannot verify each other like this.' })).status === 403, 'members cannot sign off each other');
  ok((await api(zawadi, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'organisation', statement: 'Pretending to be the organisation here.' })).status === 403, 'members cannot post organisation feedback');
  ok((await api(orgPage, `/api/teams/${teamId}/endorsements`, 'POST', { kind: 'organisation', statement: 'The team delivered a working SMS pilot our farmers already use.' })).status === 201, 'brief owner leaves feedback');
  ok(sql(`select count(*) from "Notification" where "userId"='${zawadiId}' and kind='endorsement'`) >= '2', 'Zawadi notified of both');

  console.log('Verified public profile');
  const handle = `zawadi-${s}`;
  const me = await api(zawadi, '/api/me', 'PUT', { handle, phone: '0712 345 678', whatsappOptIn: true });
  ok(me.status === 200 && me.body.user.phone === '+254712345678', 'phone normalised to +254712345678');
  let kofi; ok((await api(kofi = await login(browser, 'kofi@example.com'), '/api/me', 'PUT', { handle })).status === 409, 'handle must be unique');
  ok((await api(kofi, '/api/me', 'PUT', { handle: 'admin' })).status === 400, 'reserved handle rejected');
  ok((await api(lindiwe, '/api/portfolio', 'POST', { title: 'Not mine', description: 'Trying to link a team I was not on.', teamId })).status === 403, 'cannot link a team you were not on');
  await zawadi.goto(BASE + `/portfolio/add?teamId=${teamId}`);
  ok(await zawadi.locator('#teamId').inputValue() === teamId, 'add-project form pre-selects the team');
  const pp = await api(zawadi, '/api/portfolio', 'POST', { title: 'Farm price SMS', description: 'Daily market prices by SMS for 300 farmers.', results: 'Farmers sold maize 12% higher on average.', teamId, techStack: 'Python, Africa\'s Talking' });
  ok(pp.status === 201, 'portfolio project linked to the team');
  await anon.goto(BASE + `/u/${handle}`);
  ok(await anon.locator('text=Verified by a mentor').count() >= 1, 'public page shows the verified badge');
  ok(await anon.locator('text=owned the SMS gateway integration end to end').count() === 1, 'mentor statement shown');
  ok(await anon.locator('text=farmers already use').count() === 1, 'organisation feedback shown');
  ok(await anon.locator('text=Weekly log').count() === 1, 'weekly log from check-ins shown');
  ok(await anon.locator('text=+254').count() === 0 && await anon.locator('text=zawadi@example.com').count() === 0, 'no phone or email on public page');
  ok(await anon.locator('text=Certificate').count() === 0, 'no certificate until the team finishes');
  ok((await anon.goto(BASE + `/u/${handle}/certificate/${pp.body.item.id}`)).status() === 404, 'certificate 404 before completion');
  await anon.goto(BASE + `/u/${handle}`);
  await anon.screenshot({ path: SHOTS + 'public-profile.png', fullPage: true });

  console.log('WhatsApp');
  const wa = await request.newContext();
  const v = await wa.get(BASE + '/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=verifyme&hub.challenge=42');
  ok(v.status() === 200 && (await v.text()) === '42', 'webhook verification handshake');
  ok((await wa.get(BASE + '/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=42')).status() === 403, 'wrong verify token → 403');
  const payload = (text) => JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ from: '254712345678', type: 'text', text: { body: text } }] } }] }] });
  const sign = (b) => 'sha256=' + crypto.createHmac('sha256', 'testsecret').update(b).digest('hex');
  const body1 = payload(`Team: ${teamName}\nDone: got the API key and sent the first SMS\nNext: scrape prices\nBlockers: none\nHealth: green`);
  ok((await wa.post(BASE + '/api/whatsapp/webhook', { data: body1, headers: { 'content-type': 'application/json', 'x-hub-signature-256': 'sha256=bad' } })).status() === 401, 'bad signature → 401');
  const before = Number(sql(`select count(*) from "TeamCheckIn" where "teamId"='${teamId}'`));
  ok((await wa.post(BASE + '/api/whatsapp/webhook', { data: body1, headers: { 'content-type': 'application/json', 'x-hub-signature-256': sign(body1) } })).status() === 200, 'signed message accepted');
  ok(Number(sql(`select count(*) from "TeamCheckIn" where "teamId"='${teamId}'`)) === before + 1, 'WhatsApp check-in saved to the team');
  ok(sql(`select "healthStatus" || '|' || coalesce(blockers,'NULL') from "TeamCheckIn" where "teamId"='${teamId}' order by "createdAt" desc limit 1`) === 'green|NULL', 'parsed health and "none" blockers');
  const stop = payload('STOP');
  await wa.post(BASE + '/api/whatsapp/webhook', { data: stop, headers: { 'content-type': 'application/json', 'x-hub-signature-256': sign(stop) } });
  ok(sql(`select "whatsappOptIn" from "User" where id='${zawadiId}'`) === 'f', 'STOP opts out');

  console.log('Reminders job');
  const cr = await request.newContext();
  ok((await cr.get(BASE + '/api/cron/reminders')).status() === 401, 'cron without secret → 401');
  const r1 = await cr.get(BASE + '/api/cron/reminders', { headers: { authorization: 'Bearer cronsecret' } });
  const j1 = await r1.json();
  ok(r1.status() === 200 && j1.sessionReminders >= 2, `24h session reminder sent to mentor and mentee (${JSON.stringify(j1)})`);
  const j2 = await (await cr.get(BASE + '/api/cron/reminders', { headers: { authorization: 'Bearer cronsecret' } })).json();
  ok(j2.sessionReminders === 0, 'running again does not double-send');

  console.log('Notifications');
  await zawadi.goto(BASE + '/dashboard');
  await zawadi.waitForTimeout(800);
  const bell = zawadi.locator('header a[href="/notifications"]').first();
  ok(/unread/.test(await bell.getAttribute('aria-label')), 'bell shows unread count');
  await zawadi.goto(BASE + '/notifications');
  ok(await zawadi.locator('text=signed off your work').count() >= 1, 'notifications page lists the sign-off');
  ok(await zawadi.locator('text=Mentor session tomorrow').count() >= 1, 'and the session reminder');
  await zawadi.click('text=Mark all read');
  await zawadi.waitForTimeout(800);
  ok(sql(`select count(*) from "Notification" where "userId"='${zawadiId}' and "readAt" is null`) === '0', 'mark all read');
  ok(sql(`select count(*) from "Notification" where "userId"='${zawadiId}' and kind='application' and title like '%Test User%${teamName}%'`) === '1', 'lead was notified of the application');

  console.log('Completion, certificate and demo day');
  const dd = await api(admin, '/api/demo-days', 'POST', { title: `Demo day ${s}`, startsAt: new Date(Date.now() + 14 * 864e5).toISOString(), streamUrl: 'https://youtube.com/live/x' });
  ok(dd.status === 201, 'admin schedules a demo day');
  ok((await api(zawadi, '/api/demo-days', 'POST', { title: 'Mine', startsAt: new Date(Date.now() + 864e5).toISOString() })).status === 403, 'members cannot schedule demo days');
  await zawadi.goto(BASE + `/teams/${teamId}`);
  ok(await zawadi.locator('text=Present at demo day').count() === 1, 'lead sees demo day sign-up');
  await zawadi.fill('#summary', 'An SMS service that sends farmers daily market prices.');
  await zawadi.fill('#demoUrl', 'https://shamba.example.com');
  if (await zawadi.locator('#dayId').count()) await zawadi.selectOption('#dayId', dd.body.demoDay.id);
  await zawadi.click('button:has-text("Join the line-up")');
  await zawadi.waitForSelector('text=on the line-up');
  ok(true, 'team joined the line-up');
  ok((await api(kofi, `/api/demo-days/${dd.body.demoDay.id}/entries`, 'POST', { teamId, summary: 'Kofi is not a lead so this should fail.' })).status === 403, 'non-lead cannot sign the team up');
  await anon.goto(BASE + '/demo-day');
  ok(await anon.locator(`text=${teamName}`).count() >= 1, 'team appears on public demo day page');
  await anon.screenshot({ path: SHOTS + 'demo-day.png', fullPage: true });
  ok((await api(zawadi, `/api/teams/${teamId}`, 'PUT', { status: 'COMPLETED' })).status === 200, 'team completed');
  const cert = await anon.goto(BASE + `/u/${handle}/certificate/${pp.body.item.id}`);
  ok(cert.status() === 200 && await anon.locator('text=Zawadi Mwangi').count() === 1 && await anon.locator('text=Amani Odhiambo').count() === 1, 'certificate shows member and mentor');
  await anon.screenshot({ path: SHOTS + 'certificate.png', fullPage: true });
  await anon.goto(BASE + `/u/${handle}`);
  ok(await anon.locator('a:has-text("Certificate")').count() === 1, 'certificate link on public profile');

  console.log('Mentor profile and low-data mode');
  await anon.goto(BASE + `/mentors/${amaniId}`);
  ok(await anon.locator('text=teams supported').count() === 1 && await anon.locator('text=Has signed off the work of').count() === 1, 'mentor stats shown');
  const lite = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await lite.addCookies([{ name: 'lite', value: '1', url: BASE }]);
  const lp = await lite.newPage();
  await lp.goto(BASE + '/');
  ok(await lp.evaluate(() => document.documentElement.classList.contains('lite')), 'lite cookie turns on low-data mode');
  ok(await lp.locator('footer >> text=Low-data mode').count() === 1, 'toggle in footer');
  const dataSaver = await browser.newContext();
  await dataSaver.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const dp = await dataSaver.newPage(); await dp.goto(BASE + '/');
  ok(await dp.evaluate(() => document.documentElement.classList.contains('lite')), 'browser Save-Data turns it on by default');

  console.log('Profile settings');
  await zawadi.goto(BASE + '/settings/profile');
  ok(await zawadi.locator('#handle').inputValue() === handle && await zawadi.locator('#phone').inputValue() === '+254712345678', 'settings show handle and phone');
  await zawadi.screenshot({ path: SHOTS + 'settings.png', fullPage: true });

  for (const p of [admin, orgPage, zawadi, test, amani, lindiwe, kofi]) if (p.errors?.length) ok(false, 'page errors: ' + p.errors.join(' | '));
  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
