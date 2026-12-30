import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync('src/lib/server/providerId.ts', 'utf8').replace("import 'server-only';", '');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { inspectProvider, responseShape, ProviderError, validOAuthState } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const config = { redirectUri: 'http://localhost:3000/providerid', healthClientId: 'health-client', healthSecret: 'health-secret', providerClientId: 'provider-client', providerSecret: 'provider-secret' };

function mockResponses(responses) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    const next = responses.shift();
    assert.ok(next, 'Unexpected extra upstream request');
    return next;
  };
  return calls;
}
const json = (data, status = 200) => Response.json(data, { status });

test('callback requires a matching, unexpired browser state', () => {
  const state = 'a'.repeat(64);
  const now = 1000000;
  assert.equal(validOAuthState(`${state}.${now - 100}`, state, now), true);
  for (const [cookie, supplied] of [
    [undefined, state], [`${state}.${now}`, null], [`${state}.${now}`, 'b'.repeat(64)],
    [`${state}.${now - 600001}`, state], [`${state}.${now + 1}`, state],
    [`${state}.NaN`, state], [`${state}.${now}.extra`, state],
  ]) assert.equal(validOAuthState(cookie, supplied, now), false);
});

test('inspects the complete flow without exposing tokens or profile values', async () => {
  const calls = mockResponses([
    json({ status: 'success', data: { access_token: 'health-token' } }),
    json({ status: 200, data: { access_token: 'provider-token' } }),
    json({ status: 200, data: { provider_id: 'private-id', firstname_th: 'private-name', organization: [{ hcode: '01072', position: null, nested: { token: 'private-nested-token' } }] } }),
  ]);
  const result = await inspectProvider('one-time-code', config);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].init.body.get('redirect_uri'), config.redirectUri);
  assert.equal(calls[0].init.body.get('code'), 'one-time-code');
  assert.equal(JSON.parse(calls[1].init.body).token, 'health-token');
  assert.equal(calls[2].init.headers.Authorization, 'Bearer provider-token');
  assert.ok(calls.every(call => call.init.redirect === 'error' && call.init.cache === 'no-store'));
  const output = JSON.stringify(result);
  for (const value of ['health-token', 'provider-token', 'private-id', 'private-name', '01072', 'private-nested-token']) assert.equal(output.includes(value), false);
  assert.equal(result.profile.data.organization[0].hcode, '<string>');
  assert.equal(result.profile.data.organization[0].position, null);
});

test('supports the supplied Health ID status_code envelope', async () => {
  mockResponses([
    json({ status_code: 200, data: { access_token: 'health-token' } }),
    json({ status: 200, data: { access_token: 'provider-token' } }),
    json({ status: 200, data: {} }),
  ]);
  assert.ok((await inspectProvider('code', config)).profile);
});

test('stops at HTTP errors, invalid envelopes, missing tokens and non-JSON responses', async () => {
  for (const response of [
    json({ status: 200, data: { access_token: 'private' } }, 401),
    json({ status: 400, data: { access_token: 'private' } }),
    json({ status: 200, data: {} }),
    json({ status: 200, data: { access_token: '' } }),
    json({ status: 200, data: [] }),
    new Response('<html>private</html>', { status: 502 }),
  ]) {
    const calls = mockResponses([response]);
    await assert.rejects(inspectProvider('code', config), error => {
      assert.ok(error instanceof ProviderError);
      assert.equal(error.stage, 'health_token');
      assert.equal(JSON.stringify(error).includes('private'), false);
      return true;
    });
    assert.equal(calls.length, 1);
  }
});

test('network failures do not echo request secrets', async () => {
  globalThis.fetch = async () => { throw new Error('secret from request'); };
  await assert.rejects(inspectProvider('code', config), error => {
    assert.equal(error.httpStatus, null);
    assert.equal(error.message.includes('secret'), false);
    return true;
  });
});

test('shape inspection hides all primitive values and bounds arrays', () => {
  assert.deepEqual(responseShape({ email: 'private@example.test', age: 42, active: true, empty: null }), { email: '<string>', age: '<number>', active: '<boolean>', empty: null });
  assert.equal(responseShape(Array(100).fill('secret')).length, 10);
});

test('selected Org is signed and cannot be changed during callback', async () => {
  const { createOAuthFlow, readOAuthFlow } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
  const state = 'b'.repeat(64);
  const cookie = createOAuthFlow(state, '00002', 'test-secret', 1000);
  assert.equal(readOAuthFlow(cookie, state, 'test-secret', 1100), '00002');
  assert.equal(readOAuthFlow(cookie.replace('.00002.', '.00001.'), state, 'test-secret', 1100), null);
  assert.equal(readOAuthFlow(cookie, 'a'.repeat(64), 'test-secret', 1100), null);
  assert.equal(readOAuthFlow(cookie, state, 'wrong-secret', 1100), null);
  assert.equal(readOAuthFlow(cookie, state, 'test-secret', 601001), null);
});

test('maps the selected Org, ignores provider roles, rejects missing or ambiguous membership', async () => {
  const { mapProviderIdentity, providerSubjectHash } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
  const profile = { provider_id: 'id-1', name_th: 'ชื่อ ทดสอบ', role: 'admin', organization: [
    { hcode: '00001', position: 'Org 1' }, { hcode: '00002', position: 'Org 2' },
  ] };
  const mapped = mapProviderIdentity(profile, '00002');
  assert.equal(mapped.position, 'Org 2');
  assert.equal(mapped.service_unit_code, '00002');
  assert.equal(mapped.subject_hash, providerSubjectHash('id-1'));
  assert.equal(mapped.issuer, 'https://provider.id.th');
  assert.equal('role' in mapped, false);
  assert.equal('provider_id' in mapped, false);
  assert.throws(() => mapProviderIdentity(profile, '00003'));
  assert.throws(() => mapProviderIdentity({ ...profile, provider_id: null }, '00002'));
  assert.throws(() => mapProviderIdentity({ ...profile, organization: {} }, '00002'));
  assert.throws(() => mapProviderIdentity({ ...profile, organization: [profile.organization[1], profile.organization[1]] }, '00002'));
  // Login must inspect the entire upstream array, even beyond the diagnostics' 10-item limit.
  assert.equal(mapProviderIdentity({ ...profile, organization: [...Array(11).fill(profile.organization[0]), profile.organization[1]] }, '00002').position, 'Org 2');
});
