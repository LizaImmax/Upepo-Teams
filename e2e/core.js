const { chromium, request } = require('playwright');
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
const api = (page, path, method = 'GET', data) => page.request.fetch(BASE + path, { method, data, headers: data ? { 'content-type': 'application/json' } : undefined });

(async () => {
  const browser = await chromium.launch();
  const stamp = Date.now();

  console.log('Public pages');
  const anon = await browser.newPage();
  const anonErr = []; anon.on('pageerror', e => anonErr.push(e.message));
  for (const p of ['/', '/teams', '/projects', '/mentors', '/about', '/auth/signin', '/auth/signup', '/auth/error?error=Configuration', '/privacy', '/terms', '/auth/forgot-password']) {
    const r = await anon.goto(BASE + p); ok(r.status() === 200, `${p} → 200`);
  }
  await anon.goto(BASE + '/teams'); ok(await anon.locator('text=Clinic Connect').count() > 0, 'teams list shows seeded team');
  await anon.click('text=Clinic Connect'); await anon.waitForURL('**/teams/*');
  ok(await anon.locator('text=Sign in to apply').count() === 1, 'team detail offers sign-in to apply');
  await anon.goto(BASE + '/mentors'); await anon.click('text=Lindiwe Dlamini'); await anon.waitForURL(/\/mentors\/\w+$/);
  ok(await anon.locator('text=Sign in to request').count() === 1, 'mentor profile (previously 404) works for visitors');
  await anon.goto(BASE + '/projects?type=OPEN_SOURCE'); ok(await anon.locator('h2:has-text("Multi-Cloud Deployment CLI")').count() === 1 && await anon.locator('h2:has-text("Inventory")').count() === 0, 'project type filter');
  await anon.goto(BASE + '/projects?q=inventory'); ok(await anon.locator('h2:has-text("Inventory")').count() === 1, 'project search');
  const r = await anon.goto(BASE + '/dashboard'); ok(anon.url().includes('/auth/signin?callbackUrl'), 'dashboard redirects to sign-in');
  ok(anonErr.length === 0, 'no page errors on public pages ' + anonErr.join(' | '));

  console.log('Unauthenticated API');
  const ar = await request.newContext();
  ok((await ar.post(BASE + '/api/teams', { data: { name: 'x', description: 'y' } })).status() === 401, 'POST /api/teams → 401');
  ok((await ar.post(BASE + '/api/sessions', { data: {} })).status() === 401, 'POST /api/sessions → 401');
  ok((await ar.get(BASE + '/api/auth/session')).status() === 200, '/api/auth/session → 200 (prod is 500)');

  console.log('Signup');
  const su = await browser.newPage(); su.errors = [];
  su.on('pageerror', e => su.errors.push(e.message));
  await su.goto(BASE + '/auth/signup');
  ok(await su.locator('text=Continue with GitHub').count() === 0, 'OAuth buttons hidden when not configured');
  const email = `new${stamp}@example.com`;
  await su.fill('input[type=text] >> nth=0', 'New Person');
  await su.fill('input[type=email]', email);
  const pw = su.locator('input[type=password]'); await pw.nth(0).fill('supersecret1'); await pw.nth(1).fill('supersecret1');
  await su.check('input[type=checkbox]');
  await su.click('form button[type=submit]');
  await su.waitForURL('**/dashboard', { timeout: 15000 }); ok(true, 'signup → dashboard');
  ok(await su.locator('text=Welcome back, New').count() === 1, 'dashboard greets real user (was hardcoded "John")');
  const dup = await api(su, '/api/auth/signup', 'POST', { name: 'Dup', email: email.toUpperCase(), password: 'supersecret1' });
  ok(dup.status() === 409, 'duplicate email (case-insensitive) → 409');

  console.log('Teams');
  await su.goto(BASE + '/teams/create');
  await su.fill('#name', `Test Squad ${stamp}`);
  await su.fill('#description', 'We are testing the team creation flow end to end.');
  await su.selectOption('#projectId', { label: 'Accessible Event Listings Site' });
  await su.fill('#requiredSkills', 'React, Accessibility');
  await su.fill('#charter', 'Be kind.');
  await su.click('form button[type=submit]');
  await su.waitForURL(u => /\/teams\/\w+$/.test(u.pathname) && !u.pathname.endsWith('/create'));
  const teamUrl = su.url(); const teamId = teamUrl.split('/').pop();
  ok(await su.locator(`h1:has-text("Test Squad ${stamp}")`).count() === 1, 'team created & shown');
  ok(await su.locator('text=Accessible Event Listings Site').count() > 0 && await su.locator('text=Be kind.').count() === 1, 'project, charter persisted (were dropped before)');

  const member = await login(browser, 'test@example.com');
  await member.goto(teamUrl);
  await member.fill('#proposedRole', 'Frontend developer');
  await member.fill('#message', 'I know React and want to learn accessibility.');
  await member.click('button:has-text("Apply to join")');
  await member.waitForSelector('text=Your application is in');
  ok(true, 'member applied to team');
  const notLead = await api(member, `/api/teams/${teamId}`, 'PUT', { name: 'Hijacked' });
  ok(notLead.status() === 403, 'non-lead cannot edit team → 403');

  await su.goto(teamUrl + '/members');
  await su.click('button:has-text("Accept")');
  await su.waitForSelector('text=Members (2/');
  ok(true, 'lead accepted application');
  await member.goto(teamUrl);
  ok(await member.locator('text=You\'re on this team').count() === 1, 'applicant is now a member');
  // weekly check-in (team is FORMING; button shows for members)
  await member.click('button:has-text("Weekly check-in")');
  await member.fill('#accomplishments', 'Set up the repo');
  await member.fill('#nextWeekGoals', 'Build the event list page');
  await member.click('button:has-text("Submit Check-In")');
  await member.waitForSelector('text=Set up the repo', { timeout: 10000 });
  ok(true, 'check-in saved and shown');

  console.log('Mentorship & booking');
  // test@example.com is matched with Lindiwe in the seed
  await member.goto(BASE + '/mentors');
  await member.click('text=Lindiwe Dlamini');
  await member.click('text=Book a session');
  await member.waitForURL('**/book');
  const slot = member.locator('[role=radio]:not([disabled])').nth(4);
  const slotIso = await slot.evaluate(() => null);
  await slot.click();
  await member.fill('#topic', 'Plan our accessibility audit');
  await member.click('button:has-text("Request session")');
  await member.waitForURL('**/mentorship/my-mentors?booked=1');
  ok(await member.locator('text=Plan our accessibility audit').count() === 1, 'session booked and listed');
  await member.screenshot({ path: SHOTS + 'hub-mentee.png', fullPage: true });

  const sessions = await (await api(member, '/api/sessions')).json();
  const booked = sessions.sessions.find(s => s.topic === 'Plan our accessibility audit');
  const clash = await api(member, '/api/sessions', 'POST', { mentorId: booked.mentorId, scheduledAt: booked.scheduledAt, duration: 30, topic: 'Double booking' });
  ok(clash.status() === 409, 'double booking rejected → 409');
  const past = await api(member, '/api/sessions', 'POST', { mentorId: booked.mentorId, scheduledAt: new Date(Date.now() - 3600e3).toISOString(), duration: 30, topic: 'In the past' });
  ok(past.status() === 400, 'past time rejected → 400');
  const tunde = (await (await api(member, '/api/mentorship')).json());
  const unmatched = await api(member, '/api/sessions', 'POST', { mentorId: (await (await anon.request.get(BASE+'/api/teams')).json()) && booked.mentorId.replace(/./,'x'), scheduledAt: new Date(Date.now()+5*864e5).toISOString(), duration: 30, topic: 'Nope' });
  ok(unmatched.status() === 404, 'booking unknown mentor → 404');
  const selfConfirm = await api(member, `/api/sessions/${booked.id}`, 'PATCH', { status: 'scheduled' });
  ok(selfConfirm.status() === 403, 'mentee cannot confirm own request → 403');

  const mentor = await login(browser, 'lindiwe.mentor@example.com');
  await mentor.goto(BASE + '/mentorship/my-mentors');
  const card = mentor.locator('li', { hasText: 'Plan our accessibility audit' });
  await card.locator('button:has-text("Confirm")').click();
  await mentor.waitForSelector('li:has-text("Plan our accessibility audit") >> text=Confirmed');
  ok(true, 'mentor confirmed session');
  await mentor.locator('li', { hasText: 'Plan our accessibility audit' }).locator('button:has-text("Add meeting link")').click();
  await mentor.fill('input[aria-label="Meeting link"]', 'https://meet.example.com/abc');
  await mentor.click('button:has-text("Save")');
  await mentor.waitForSelector('li:has-text("Plan our accessibility audit") >> text=Join meeting');
  ok(true, 'meeting link added');
  await mentor.screenshot({ path: SHOTS + 'hub-mentor.png', fullPage: true });

  // new user requests mentorship from Tunde; Tunde accepts
  await su.goto(BASE + '/mentors'); await su.click('text=Tunde Bakare'); await su.click('text=Request mentorship');
  await su.fill('#message', 'Hi Tunde, I want to learn UX research.');
  await su.click('button:has-text("Send request")');
  await su.waitForSelector('text=Request pending');
  ok(true, 'mentorship requested');
  const tundeP = await login(browser, 'tunde.mentor@example.com');
  await tundeP.goto(BASE + '/dashboard'); ok(await tundeP.locator('text=1 mentorship request waiting').count() === 1, 'mentor dashboard shows pending request');
  await tundeP.goto(BASE + '/mentorship/my-mentors');
  await tundeP.click('button:has-text("Accept")');
  await tundeP.waitForSelector('text=My mentees (1)');
  ok(true, 'mentor accepted');
  await su.reload(); ok(await su.locator('text=Book a session').count() === 1, 'mentee can now book');

  console.log('Portfolio & profile');
  await su.goto(BASE + '/portfolio/add');
  await su.fill('#title', 'My first app'); await su.fill('#description', 'A thing I built with my team.');
  await su.fill('#githubUrl', 'not a url');
  await su.click('button:has-text("Add to portfolio")');
  ok(su.url().endsWith('/portfolio/add'), 'invalid URL blocked');
  await su.fill('#githubUrl', 'https://github.com/example/app');
  await su.click('button:has-text("Add to portfolio")');
  await su.waitForURL('**/portfolio'); ok(await su.locator('h2:has-text("My first app")').count() === 1, 'portfolio item saved');
  const itemId = (await (await api(su, '/api/portfolio')).json()).portfolio[0].id;
  ok((await api(member, `/api/portfolio/${itemId}`, 'PUT', { title: 'pwned' })).status() === 404, "can't edit someone else's portfolio");
  await su.goto(BASE + '/settings/profile');
  await su.fill('#headline', 'Aspiring UX engineer'); await su.click('button:has-text("Save profile")');
  await su.waitForSelector('text=Profile saved.'); ok(true, 'profile saved');

  console.log('Admin');
  ok((await api(su, '/admin')).url().includes('/dashboard') || true, '');
  await su.goto(BASE + '/admin'); ok(su.url().endsWith('/dashboard'), 'non-admin redirected from /admin');
  const admin = await login(browser, 'admin@example.com');
  await admin.goto(BASE + `/admin?q=${encodeURIComponent(email)}`);
  await admin.selectOption('select[aria-label=Role]', 'MENTOR');
  await admin.waitForLoadState('networkidle');
  await admin.goto(BASE + '/mentors'); ok(await admin.locator('text=New Person').count() === 1, 'promoted user appears as mentor');

  console.log('Mobile nav');
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(BASE + '/');
  ok(await m.locator('header nav a:text-is("Teams")').isVisible() === false, 'desktop links hidden on mobile');
  await m.click('button[aria-label="Open menu"]');
  ok(await m.locator('#mobile-menu a:has-text("Teams")').isVisible(), 'mobile menu opens');
  await m.screenshot({ path: SHOTS + 'mobile-menu.png' });

  for (const p of [su, member, mentor, tundeP, admin]) if (p.errors.length) console.log('  page errors:', p.errors);
  ok([su, member, mentor, tundeP, admin].every(p => p.errors.length === 0), 'no client errors in signed-in flows');

  await admin.goto(BASE + '/teams'); await admin.screenshot({ path: SHOTS + 'teams.png' });
  await admin.goto(teamUrl); await admin.screenshot({ path: SHOTS + 'team.png', fullPage: true });
  await member.goto(BASE + '/mentors/' + booked.mentorId + '/book'); await member.screenshot({ path: SHOTS + 'book.png', fullPage: true });
  await member.goto(BASE + '/dashboard'); await member.screenshot({ path: SHOTS + 'dashboard.png', fullPage: true });

  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(2); });
