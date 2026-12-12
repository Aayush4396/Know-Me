'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');

const {
  DEFAULT_QUESTIONS,
  normalizeAnswer,
  isCorrectAnswer,
  formatScoreSummary,
  runQuiz,
} = require('../index');

test('normalizeAnswer trims, collapses whitespace, and lowercases', () => {
  assert.equal(normalizeAnswer('  DDLJ '), 'ddlj');
  assert.equal(normalizeAnswer('Dark   Blue'), 'dark blue');
  assert.equal(normalizeAnswer('   '), '');
  assert.equal(normalizeAnswer(null), '');
});

test('isCorrectAnswer performs case-insensitive comparisons and rejects blanks', () => {
  assert.equal(isCorrectAnswer('DDLJ', 'ddlj'), true);
  assert.equal(isCorrectAnswer('Blue', '  bLuE  '), true);
  assert.equal(isCorrectAnswer('Blue', ''), false);
  assert.equal(isCorrectAnswer('Blue', 'Red'), false);
});

test('formatScoreSummary formats denominator, percentage, and blank name fallback', () => {
  assert.equal(formatScoreSummary('Aayush', 2, 2), "Aayush's score: 2/2 (100%)");
  assert.equal(formatScoreSummary('', 1, 2), "Player's score: 1/2 (50%)");
});

test('runQuiz handles mixed-case and incorrect piped inputs end-to-end', async () => {
  const input = new PassThrough();
  const chunks = [];
  const output = new PassThrough();
  output.on('data', (chunk) => chunks.push(chunk.toString('utf8')));

  const quizPromise = runQuiz({ input, output, questions: DEFAULT_QUESTIONS });
  input.end('Aayush\n ddlj \nRed\n');

  const result = await quizPromise;
  const rendered = chunks.join('');

  assert.equal(result.playerName, 'Aayush');
  assert.equal(result.score, 1);
  assert.equal(result.total, 2);
  assert.match(rendered, /Welcome to the Know Me quiz!/);
  assert.match(rendered, /Better luck next time! The answer is Blue\./);
  assert.match(rendered, /Aayush's score: 1\/2 \(50%\)/);
});
