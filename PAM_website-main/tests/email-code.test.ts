import assert from 'node:assert/strict';
import test from 'node:test';
import { loginCodeMessage } from '../server/portal/emailCode.js';

test('portal email presents one code clearly in HTML and plain text', () => {
  const message = loginCodeMessage('012345');
  assert.match(message.html, /<html lang="en">/);
  assert.match(message.html, /Your sign-in code/);
  assert.match(message.html, />012345<\/td>/);
  assert.match(message.html, /10 minutes/);
  assert.match(message.text, /Your sign-in code is: 012345/);
  assert.match(message.text, /10 minutes/);
  assert.doesNotMatch(message.html, /https?:\/\/|<script/i);
});

test('portal email rejects values that could inject markup', () => {
  assert.throws(() => loginCodeMessage('<12345'), /Invalid portal sign-in code/);
  assert.throws(() => loginCodeMessage('12345\r\n'), /Invalid portal sign-in code/);
});
