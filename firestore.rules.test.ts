import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');

function readRules(): string {
  if (fs.existsSync(rulesPath)) return fs.readFileSync(rulesPath, 'utf8');
  return fs.readFileSync(draftPath, 'utf8');
}

test('Dirty Dozen #1 & #2: Default-deny catch-all and PII isolation forbid listing /users', () => {
  const rules = readRules();
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  assert.match(rules, /match \/users\/\{userId\}[\s\S]*allow list: if false;/);
});

test('Dirty Dozen #3, #4, #5: Profile schema blocks shadow fields and level-skipping', () => {
  const rules = readRules();
  assert.match(rules, /data\.keys\(\)\.hasAll\(\[/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(\[/);
  assert.match(rules, /incoming\(\)\.unlockedLevel == 1/);
  assert.match(rules, /incoming\(\)\.unlockedLevel <= existing\(\)\.unlockedLevel \+ 1/);
});

test('Dirty Dozen #6 & #7: Identity spoofing and unverified emails are blocked', () => {
  const rules = readRules();
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /data\.uid == userId/);
  assert.match(rules, /resource\.data\.uid == request\.auth\.uid/);
});

test('Dirty Dozen #8 & #9: Server timestamps and immutable fields enforced', () => {
  const rules = readRules();
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rules, /incoming\(\)\.email == existing\(\)\.email/);
});

test('Dirty Dozen #10, #11, #12: ID hardening, immutable exam records, and bounded arrays enforced', () => {
  const rules = readRules();
  assert.match(rules, /isValidId\(/);
  assert.match(rules, /isValidDateId\(/);
  assert.match(rules, /match \/examAttempts\/\{attemptId\}[\s\S]*allow update: if false;[\s\S]*allow delete: if false;/);
  assert.match(rules, /isValidStringArray\(data\.achievements, 30\)/);
  assert.match(rules, /isValidLevelArray\(data\.passedLevels\)/);
});
