// Launch-readiness checks: legal pages, honest homepage, security headers, health,
// rate limits, emails, password reset, availability, calendar files, reports and
// moderation, team activity, 360 feedback, data export and account deletion, SEO.
// Needs the app running with the mock email service (see e2e/README.md).
const { chromium, request } = require('playwright');
const fs = require('fs');
const path = require('path');
const { BASE, SHOTS, sql, MOCK_DIR } = require('./env');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗', m); } };

async function login(browser, email, password = 'password123') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await page.goto(BASE + '/auth/signin');
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('form button[type=submit]');
  await page.waitForURL('**/dashboard', { timeout: 15000 });
  return page;
}
const api = async (page, p, method = 'GET', data) => {
  const r = await page.request.fetch(BASE + p, { method, data, headers: data ? { 'content-type': 'application/json' } : undefined });
  let body = {}; try { body = await r.json(); } catch {}
  return { status: r.status(), body, headers: r.headers() };
};
const EMAILS = path.join(MOCK_DIR, 'emails.jsonl');
const emails = () => (fs.existsSync(EMAILS) ? fs.readFileSync(EMAILS, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).body) : []);
const emailsTo = (addr) => emails().filter((e) => e.to.includes(addr));
const linkIn = (e, p) => (e.text.match(new RegExp(`https?://[^\\s]*${p}[^\\s]*`)) || [])[0];
const id = (email) => sql(`select id from "User" where email='${email}'`);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  const s = Date.now();
  // Reset what earlier runs of this script left behind.
  sql(`update "User" set availability=null, "maxMentees"=null where email in ('lindiwe.mentor@example.com','amani.mentor@example.com')`);
  sql(`update "User" set "hiddenAt"=null, handle=null where email in ('lindiwe.mentor@example.com')`);
  sql(`update "User" set "emailNotifications"=true where email='amani.mentor@example.com'`);
  sql(`delete from "Report"`);
  sql(`delete from "TeamPost"`);
  sql(`delete from "Feedback" where "teamId" is not null`);
  sql(`delete from "Mentorship" where "menteeId" in (select id from "User" where email in ('kofi@example.com','test@example.com')) and "mentorId"=(select id from "User" where email='amani.mentor@example.com')`);
  sql(`update "MentorSession" set status='cancelled' where status in ('requested','scheduled') and "menteeId"=(select id from "User" where email='test@example.com') and topic like 'Launch %'`);
  if (fs.existsSync(EMAILS)) fs.unlinkSync(EMAILS);

  console.log('Honest homepage and about page');
  const anon = await browser.newPage();
  for (const p of ['/', '/about']) {
    await anon.goto(BASE + p);
    const t = await anon.locator('body').innerText();
    ok(!/70%|500\+|150\+|45\+|5000\+|Sarah Chen|Series A|1000\+ reviews/.test(t), `${p}: no made-up figures or testimonials`);
  }
  await anon.goto(BASE + '/');
  ok(await anon.locator('text=Weekly team check-ins').count() === 1, 'home shows what members get while there are few teams');
  ok(await anon.locator('text=Proof employers can check').count() === 1, 'placeholder testimonials replaced');
  ok(await anon.locator('text=We don\'t guarantee jobs').count() >= 0 && !(await anon.content()).includes('70% of our Elite'), 'FAQ no longer claims 70% job offers');

  console.log('Legal and help pages');
  for (const p of ['/privacy', '/terms', '/conduct', '/docs', '/docs/getting-started', '/docs/mentorship', '/guides', '/support', '/faq', '/blog']) {
    ok((await anon.goto(BASE + p)).status() === 200, `${p} → 200`);
  }
  ok((await anon.goto(BASE + '/docs/nope')).status() === 404, '/docs/unknown → 404');
  await anon.goto(BASE + '/privacy');
  const priv = await anon.locator('main, body').first().innerText();
  ok(/Anthropic/.test(priv) && /Meta \(WhatsApp\)/.test(priv) && /Data Protection Act/.test(priv), 'privacy names Anthropic, Meta and the Data Protection Act');
  ok(await anon.locator('footer >> a[href="/privacy"]').count() === 1 && await anon.locator('footer >> a[href="/terms"]').count() === 1 && await anon.locator('footer >> a[href="/conduct"]').count() === 1, 'footer links privacy, terms, conduct');
  await anon.goto(BASE + '/auth/signup');
  ok(await anon.locator('form a[href="/terms"]').count() === 1 && await anon.locator('form a[href="/privacy"]').count() === 1, 'signup links terms and privacy');
  ok(!(await anon.content()).includes('500+ professionals'), 'signup has no made-up member count');
  ok(await anon.locator('iframe[src*="challenges.cloudflare.com"]').count() === 0, 'no Turnstile widget until keys are set');

  console.log('Security headers and health');
  const rc = await request.newContext();
  const home = await rc.get(BASE + '/');
  const h = home.headers();
  ok(/frame-ancestors 'none'/.test(h['content-security-policy'] || ''), 'Content-Security-Policy set');
  ok(h['x-frame-options'] === 'DENY', 'X-Frame-Options: DENY');
  ok(h['x-content-type-options'] === 'nosniff', 'X-Content-Type-Options: nosniff');
  ok(h['referrer-policy'] === 'strict-origin-when-cross-origin', 'Referrer-Policy set');
  ok(!h['x-powered-by'], 'no X-Powered-By');
  const health = await rc.get(BASE + '/api/health');
  ok(health.status() === 200 && (await health.json()).database === 'ok', '/api/health → 200, database ok');

  console.log('SEO');
  const sm = await (await rc.get(BASE + '/sitemap.xml')).text();
  ok(sm.includes('/teams/') && sm.includes('/docs') && sm.includes('/mentors/'), 'sitemap lists teams, mentors and help');
  const robots = await (await rc.get(BASE + '/robots.txt')).text();
  ok(/Sitemap: .*\/sitemap\.xml/.test(robots) && /Disallow: \/api\//.test(robots), 'robots.txt points to sitemap and hides private areas');
  await anon.goto(BASE + '/');
  ok((await anon.locator('meta[property="og:image"]').getAttribute('content'))?.endsWith('/og.png'), 'home has a link-preview image');
  const teamId = sql(`select id from "Team" where name='Clinic Connect'`);
  await anon.goto(BASE + '/teams/' + teamId);
  ok(await anon.title() === 'Clinic Connect · Upepo Teams', 'team page title');
  ok((await anon.locator('meta[property="og:title"]').getAttribute('content')) === 'Clinic Connect', 'team page link preview');
  ok(await anon.locator('text=Team activity').count() === 0, 'visitors don\'t see the team feed');

  console.log('Signup, email confirmation and sign-in limits');
  const newEmail = `launch${s}@example.com`;
  const su = await browser.newPage();
  await su.goto(BASE + '/auth/signup');
  await su.fill('input[type=text] >> nth=0', 'Launch Tester');
  await su.fill('input[type=email]', newEmail);
  const pw = su.locator('input[type=password]'); await pw.nth(0).fill('firstpass1'); await pw.nth(1).fill('firstpass1');
  await su.check('input[type=checkbox]');
  await su.click('form button[type=submit]');
  await su.waitForURL('**/dashboard', { timeout: 15000 });
  await wait(300);
  const verify = emailsTo(newEmail).find((e) => /Confirm your email/.test(e.subject));
  ok(!!verify, 'signup sends a confirmation email');
  ok(await su.locator('text=Please confirm your email').count() === 1, 'dashboard asks to confirm email');
  await su.goto(linkIn(verify, '/auth/verify-email'));
  ok(await su.locator('h1:has-text("Email confirmed")').count() === 1, 'confirmation link works');
  ok(sql(`select "emailVerified" is not null from "User" where email='${newEmail}'`) === 't', 'emailVerified set');
  await su.goto(linkIn(verify, '/auth/verify-email'));
  ok(await su.locator('h1:has-text("Link not valid")').count() === 1, 'confirmation link works only once');
  await su.goto(BASE + '/dashboard');
  ok(await su.locator('text=Please confirm your email').count() === 0, 'banner gone once confirmed');

  const bad = await browser.newPage();
  for (let i = 0; i < 5; i++) {
    await bad.goto(BASE + '/auth/signin');
    await bad.fill('#email', newEmail); await bad.fill('#password', 'wrong-password'); await bad.click('form button[type=submit]');
    await bad.waitForSelector('text=Invalid email or password', { timeout: 10000 }).catch(() => {});
  }
  await bad.goto(BASE + '/auth/signin');
  await bad.fill('#email', newEmail); await bad.fill('#password', 'firstpass1'); await bad.click('form button[type=submit]');
  await bad.waitForSelector('text=Too many sign-in attempts', { timeout: 10000 }).catch(() => {});
  ok(await bad.locator('text=Too many sign-in attempts').count() === 1, 'after 5 wrong passwords, sign-in is paused even with the right one');

  console.log('Password reset');
  const fp = await browser.newPage();
  await fp.goto(BASE + '/auth/forgot-password');
  await fp.fill('input[type=email]', newEmail);
  await fp.click('form button[type=submit]');
  await fp.waitForSelector('text=we\'ve sent a link', { timeout: 10000 });
  await fp.goto(BASE + '/auth/forgot-password');
  await fp.fill('input[type=email]', `nobody${s}@example.com`);
  await fp.click('form button[type=submit]');
  await fp.waitForSelector('text=we\'ve sent a link', { timeout: 10000 });
  ok(true, 'same answer for unknown emails');
  await wait(300);
  const reset = emailsTo(newEmail).find((e) => /Reset your/.test(e.subject));
  ok(!!reset && emailsTo(`nobody${s}@example.com`).length === 0, 'reset email sent only to the real account');
  const resetUrl = linkIn(reset, '/auth/reset-password');
  await fp.goto(resetUrl);
  const rp = fp.locator('input[type=password]');
  await rp.nth(0).fill('secondpass2'); await rp.nth(1).fill('secondpass2');
  await fp.click('form button[type=submit]');
  await fp.waitForSelector('text=Your password has been changed', { timeout: 10000 });
  ok(true, 'new password saved');
  await fp.goto(resetUrl);
  ok(await fp.locator('text=invalid or has expired').count() === 1, 'reset link works only once');
  const relog = await login(browser, newEmail, 'secondpass2');
  ok(relog.url().endsWith('/dashboard'), 'sign in with the new password (and the reset clears the lockout)');

  console.log('Mentor availability and capacity');
  const lindiwe = await login(browser, 'lindiwe.mentor@example.com');
  await lindiwe.goto(BASE + '/settings/availability');
  await lindiwe.click('text=Add hours');
  ok(await lindiwe.locator('select[name="day-0"]').count() === 1, 'availability form adds a row');
  // Set precise hours through the API: every day 09:00–17:00 UTC.
  const windows = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, start: 540, end: 1020 }));
  ok((await api(lindiwe, '/api/me/availability', 'PUT', { availability: { tzOffset: 0, windows }, maxMentees: 1 })).status === 200, 'mentor saves hours and a limit of 1 mentee');
  const kofiP = await login(browser, 'kofi@example.com');
  ok((await api(kofiP, '/api/me/availability', 'PUT', { availability: null, maxMentees: 3 })).status === 403, 'members can\'t set availability');
  const lid = id('lindiwe.mentor@example.com');
  const busy = await api(kofiP, `/api/mentors/${lid}/busy?from=${new Date().toISOString()}&to=${new Date(Date.now() + 864e5).toISOString()}`);
  ok(busy.body.availability?.windows?.length === 7, 'busy endpoint returns availability');
  const test = await login(browser, 'test@example.com');
  const day = new Date(Date.now() + 3 * 864e5);
  const at = (h) => new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h)).toISOString();
  const outside = await api(test, '/api/sessions', 'POST', { mentorId: lid, scheduledAt: at(20), duration: 60, type: '1-on-1', topic: 'Launch outside hours' });
  ok(outside.status === 400 && /available hours/.test(outside.body.error), 'booking outside hours → 400');
  const inside = await api(test, '/api/sessions', 'POST', { mentorId: lid, scheduledAt: at(10), duration: 60, type: '1-on-1', topic: 'Launch inside hours' });
  ok(inside.status === 201, 'booking inside hours → 201');
  await test.goto(BASE + `/mentors/${lid}/book`);
  await test.fill('input[name=date]', at(10).slice(0, 10));
  await test.waitForTimeout(800);
  const labels = await test.locator('[role=radiogroup] button').allInnerTexts();
  ok(labels.length > 0 && labels.length <= 16, `booking form only offers times inside the mentor's hours (${labels.length} slots)`);
  ok(await test.locator('text=usual hours').count() === 1, 'booking form shows the mentor\'s hours');
  const req = await api(kofiP, '/api/mentorship', 'POST', { mentorId: lid, message: 'Could you mentor me on React please?' });
  ok(req.status === 409 && /isn't taking new mentees/.test(req.body.error), 'full mentor → request refused');
  await kofiP.goto(BASE + `/mentors/${lid}`);
  ok(await kofiP.locator('text=Not taking new mentees').count() === 1, 'profile says the mentor is full');
  ok(await kofiP.locator('text=Usual hours').count() === 1, 'profile shows usual hours');

  console.log('Calendar file');
  const ics = await test.request.get(BASE + `/api/sessions/${inside.body.session.id}/ics`);
  const icsText = await ics.text();
  ok(ics.status() === 200 && /text\/calendar/.test(ics.headers()['content-type']) && icsText.includes('BEGIN:VEVENT') && icsText.includes('Launch inside hours'), '.ics download for the mentee');
  ok((await kofiP.request.get(BASE + `/api/sessions/${inside.body.session.id}/ics`)).status() === 404, 'other people can\'t download it');
  await test.goto(BASE + '/mentorship/my-mentors');
  ok(await test.locator('a:has-text("Add to calendar")').count() >= 1, '"Add to calendar" link on sessions');

  console.log('Email notifications');
  const amaniId = id('amani.mentor@example.com');
  const before = emailsTo('amani.mentor@example.com').length;
  ok((await api(test, '/api/mentorship', 'POST', { mentorId: amaniId, message: 'Hello, could you help with deployment?' })).status === 201, 'mentorship request sent');
  await wait(300);
  const got = emailsTo('amani.mentor@example.com');
  ok(got.length === before + 1 && /asked you to be their mentor/.test(got.at(-1).subject), 'mentor is emailed about the request');
  const amani = await login(browser, 'amani.mentor@example.com');
  await amani.goto(BASE + '/settings');
  await amani.uncheck('text=Email me about mentorship');
  await amani.waitForTimeout(500);
  ok(sql(`select "emailNotifications" from "User" where id='${amaniId}'`) === 'f', 'turning email off is saved');
  ok((await api(kofiP, '/api/mentorship', 'POST', { mentorId: amaniId, message: 'Hi Amani, keen to learn deployment.' })).status === 201, 'second request sent');
  await wait(300);
  ok(emailsTo('amani.mentor@example.com').length === before + 1, 'no email once switched off (still in-app)');

  console.log('Team activity feed');
  const zawadi = await login(browser, 'zawadi@example.com');
  ok((await api(zawadi, `/api/teams/${teamId}/posts`, 'POST', { body: 'Launch test: standup moved to 7pm' })).status === 201, 'member posts an update');
  await kofiP.goto(BASE + '/teams/' + teamId);
  ok(await kofiP.locator('text=Launch test: standup moved to 7pm').count() === 1, 'teammate sees it in the feed');
  ok(await kofiP.locator('#activity >> text=joined as').count() >= 1, 'feed includes members joining');
  await kofiP.fill('#team-post', 'Launch test: designs are ready');
  await kofiP.click('#activity >> button:has-text("Post")');
  await kofiP.waitForSelector('text=Launch test: designs are ready');
  ok(true, 'post from the team page');
  ok((await api(test, `/api/teams/${teamId}/posts`, 'POST', { body: 'outsider' })).status === 403, 'outsiders can\'t post');
  ok((await api(test, `/api/teams/${teamId}/posts`)).status === 403, 'outsiders can\'t read the feed');
  const postId = sql(`select id from "TeamPost" where body='Launch test: designs are ready'`);
  ok((await api(zawadi, `/api/teams/${teamId}/posts/${postId}`, 'DELETE')).status === 200, 'team lead can delete a post');

  console.log('360 feedback');
  const zid = id('zawadi@example.com');
  const kid = id('kofi@example.com');
  ok((await api(kofiP, `/api/teams/${teamId}/feedback`, 'POST', { toUserId: zid, strengths: 'Keeps the team focused and unblocks people fast.', growthAreas: 'Delegate more testing.', isAnonymous: true })).status === 201, 'teammate gives anonymous feedback');
  ok((await api(kofiP, `/api/teams/${teamId}/feedback`, 'POST', { toUserId: kid, strengths: 'Talking to myself here.' })).status === 400, 'no feedback to yourself');
  ok((await api(test, `/api/teams/${teamId}/feedback`, 'POST', { toUserId: zid, strengths: 'I am not on this team at all.' })).status === 403, 'outsiders can\'t give feedback');
  ok((await api(kofiP, `/api/teams/${teamId}/feedback`, 'POST', { toUserId: zid, strengths: 'Keeps the team focused and unblocks people fast!', isAnonymous: true })).status === 200, 'sending again updates it');
  await zawadi.goto(BASE + '/feedback');
  ok(await zawadi.locator('text=Keeps the team focused and unblocks people fast!').count() === 1, 'member sees feedback on /feedback');
  ok(await zawadi.locator('text=A teammate').count() === 1 && await zawadi.locator('main >> text=Kofi').count() === 0, 'anonymous feedback hides the author');
  const recv = await api(zawadi, '/api/feedback');
  ok(recv.body.received.every((f) => f.from === null || f.type === 'mentor'), 'API hides anonymous authors too');
  await zawadi.goto(BASE + '/teams/' + teamId);
  ok(await zawadi.locator('text=Give feedback').count() >= 1, 'team page offers feedback to teammates');

  console.log('Reports and moderation');
  await api(lindiwe, '/api/me', 'PUT', { handle: `lindiwe-${s}` });
  ok((await api(kofiP, '/api/me', 'PUT', { handle: 'upepo-admin' })).status === 400, 'staff-like handles refused');
  ok((await api(kofiP, '/api/me', 'PUT', { handle: 'shithead' })).status === 400, 'offensive handles refused');
  await kofiP.goto(BASE + `/u/lindiwe-${s}`);
  await kofiP.click('text=Report this profile');
  await kofiP.selectOption(`select[name="reason-${lid}"]`, 'spam');
  await kofiP.fill(`textarea[name="details-${lid}"]`, 'Launch test report');
  await kofiP.click('text=Send report');
  await kofiP.waitForSelector('text=An admin will review your report');
  ok(true, 'member reports a profile');
  ok((await api(kofiP, '/api/reports', 'POST', { targetType: 'user', targetId: kid, reason: 'spam' })).status === 400, 'can\'t report yourself');
  const zpost = sql(`select id from "TeamPost" where body='Launch test: standup moved to 7pm'`);
  ok((await api(kofiP, '/api/reports', 'POST', { targetType: 'post', targetId: zpost, reason: 'inappropriate' })).status === 201, 'member reports a post');
  ok((await api(kofiP, '/api/admin/reports/x', 'PATCH', { action: 'dismiss' })).status === 403, 'members can\'t moderate');
  const admin = await login(browser, 'admin@example.com');
  await admin.goto(BASE + '/admin');
  ok(await admin.locator('a[href="/admin/reports"] >> text=2').count() === 1, 'admin sees 2 open reports');
  await admin.goto(BASE + '/admin/reports');
  ok(await admin.locator('text=Launch test report').count() === 1, 'report details in the queue');
  const rUser = sql(`select id from "Report" where "targetType"='user' and "targetId"='${lid}'`);
  const rPost = sql(`select id from "Report" where "targetType"='post'`);
  ok((await api(admin, `/api/admin/reports/${rUser}`, 'PATCH', { action: 'hide' })).status === 200, 'admin hides the profile');
  ok((await anon.goto(BASE + `/u/lindiwe-${s}`)).status() === 404, 'hidden profile → 404');
  await anon.goto(BASE + '/mentors');
  ok(await anon.locator('text=Lindiwe Dlamini').count() === 0, 'hidden mentor leaves the directory');
  ok((await api(admin, `/api/admin/reports/${rUser}`, 'PATCH', { action: 'unhide' })).status === 200, 'admin can unhide');
  ok((await anon.goto(BASE + `/u/lindiwe-${s}`)).status() === 200, 'profile back');
  ok((await api(admin, `/api/admin/reports/${rPost}`, 'PATCH', { action: 'hide' })).status === 200, 'admin hides the post');
  await kofiP.goto(BASE + '/teams/' + teamId);
  ok(await kofiP.locator('text=Launch test: standup moved to 7pm').count() === 0, 'hidden post leaves the feed');
  await admin.goto(BASE + '/admin/reports?status=actioned');
  ok(await admin.locator('text=hide by').count() >= 1, 'actioned reports keep a record');

  console.log('Data export and account deletion');
  const exp = await zawadi.request.get(BASE + '/api/me/export');
  const data = await exp.json();
  ok(exp.status() === 200 && /attachment/.test(exp.headers()['content-disposition']), 'export downloads as a file');
  ok(data.profile.email === 'zawadi@example.com' && !('password' in data.profile) && Array.isArray(data.teams), 'export has the profile and no password hash');
  ok(data.feedback.received.every((f) => !f.fromUser || f.type === 'mentor'), 'export hides anonymous authors');
  await relog.goto(BASE + '/settings');
  await relog.click('text=Delete my account…');
  await relog.fill('input[name=delete-password]', 'wrong-one');
  await relog.fill('input[name=delete-confirm]', 'DELETE');
  await relog.click('button:has-text("Delete my account")');
  await relog.waitForSelector('text=That password isn\'t right');
  ok(true, 'wrong password stops deletion');
  await relog.fill('input[name=delete-password]', 'secondpass2');
  await relog.click('button:has-text("Delete my account")');
  await relog.waitForURL((u) => !u.pathname.startsWith('/settings'), { timeout: 15000 });
  ok(sql(`select count(*) from "User" where email='${newEmail}'`) === '0', 'email removed');
  const del = sql(`select name || '|' || ("deletedAt" is not null) || '|' || coalesce(password,'none') from "User" where email like 'deleted-%@deleted.invalid' order by "deletedAt" desc limit 1`);
  ok(del === 'Deleted member|true|none', 'account anonymised');
  const gone = await browser.newPage();
  await gone.goto(BASE + '/auth/signin');
  await gone.fill('#email', newEmail); await gone.fill('#password', 'secondpass2'); await gone.click('form button[type=submit]');
  await gone.waitForSelector('text=Invalid email or password', { timeout: 10000 }).catch(() => {});
  ok(await gone.locator('text=Invalid email or password').count() === 1, 'deleted account can\'t sign in');
  ok((await api(admin, '/api/me/delete', 'POST', { confirm: 'DELETE', password: 'password123' })).status === 400, 'the only admin can\'t delete themselves');

  await admin.goto(BASE + '/settings');
  await admin.screenshot({ path: SHOTS + 'settings-hub.png', fullPage: true });
  await lindiwe.goto(BASE + '/settings/availability');
  await lindiwe.screenshot({ path: SHOTS + 'availability.png', fullPage: true });
  await zawadi.goto(BASE + '/teams/' + teamId);
  await zawadi.screenshot({ path: SHOTS + 'team-feed.png', fullPage: true });

  const errs = [lindiwe, kofiP, test, zawadi, admin, amani].flatMap((p) => p.errors);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));

  // Leave the mentor as the seed had them.
  sql(`update "User" set availability=null, "maxMentees"=null, handle=null where id='${lid}'`);
  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
