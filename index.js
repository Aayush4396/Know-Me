'use strict';

const readline = require('node:readline');

const DEFAULT_QUESTIONS = [
  { question: 'What is my fav movie? ', answer: 'DDLJ' },
  { question: 'What is my fav colour? ', answer: 'Blue' },
];

/**
 * Normalize text answers by trimming, collapsing internal spaces, and lowercasing.
 */
function normalizeAnswer(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Check trivia answer with case-insensitive, whitespace-normalized matching.
 */
function isCorrectAnswer(expected, userAnswer) {
  const normalizedExpected = normalizeAnswer(expected);
  const normalizedUser = normalizeAnswer(userAnswer);
  if (!normalizedExpected || !normalizedUser) {
    return false;
  }
  return normalizedExpected === normalizedUser;
}

/**
 * Format the final quiz score summary using dynamic question count.
 */
function formatScoreSummary(userName, score, totalQuestions) {
  const cleanName = typeof userName === 'string' && userName.trim() ? userName.trim() : 'Player';
  const safeTotal = totalQuestions > 0 ? totalQuestions : 1;
  const pctRaw = (score * 100) / safeTotal;
  const pctFormatted = Number.isInteger(pctRaw) ? String(pctRaw) : pctRaw.toFixed(2);
  const denominator = totalQuestions > 0 ? totalQuestions : 0;
  return `${cleanName}'s score: ${score}/${denominator} (${pctFormatted}%)`;
}

/**
 * Create a line reader that preserves pre-buffered lines on piped stdin.
 */
function createPromptReader(input = process.stdin, output = process.stdout) {
  const rl = readline.createInterface({ input, output, terminal: Boolean(input.isTTY) });
  const bufferedLines = [];
  const pendingResolvers = [];
  let closed = false;

  rl.on('line', (line) => {
    if (pendingResolvers.length > 0) {
      const resolve = pendingResolvers.shift();
      resolve(line);
    } else {
      bufferedLines.push(line);
    }
  });

  rl.on('close', () => {
    closed = true;
    while (pendingResolvers.length > 0) {
      const resolve = pendingResolvers.shift();
      resolve('');
    }
  });

  function ask(promptText) {
    if (output && typeof output.write === 'function') {
      output.write(promptText);
    }
    if (bufferedLines.length > 0) {
      return Promise.resolve(bufferedLines.shift());
    }
    if (closed) {
      return Promise.resolve('');
    }
    return new Promise((resolve) => {
      pendingResolvers.push(resolve);
    });
  }

  return {
    ask,
    close: () => rl.close(),
  };
}

/**
 * Run the Know-Me trivia quiz end-to-end against configurable I/O streams.
 */
async function runQuiz({
  input = process.stdin,
  output = process.stdout,
  questions = DEFAULT_QUESTIONS,
} = {}) {
  const reader = createPromptReader(input, output);
  const logLine = (msg) => {
    if (output && typeof output.write === 'function') {
      output.write(`${msg}\n`);
    }
  };

  try {
    logLine('Welcome to the Know Me quiz!');
    const rawName = await reader.ask("What's your name? ");
    const playerName = rawName.trim() || 'Player';
    let score = 0;

    for (const item of questions) {
      const userAnswer = await reader.ask(item.question);
      if (isCorrectAnswer(item.answer, userAnswer)) {
        logLine('Great!');
        score += 1;
      } else {
        logLine(`Better luck next time! The answer is ${item.answer}.`);
      }
    }

    const summary = formatScoreSummary(playerName, score, questions.length);
    logLine(summary);
    return { playerName, score, total: questions.length, summary };
  } finally {
    reader.close();
  }
}

if (require.main === module) {
  runQuiz().catch((err) => {
    console.error('Quiz failed:', err);
    process.exitCode = 1;
  });
}

module.exports = {
  DEFAULT_QUESTIONS,
  normalizeAnswer,
  isCorrectAnswer,
  formatScoreSummary,
  runQuiz,
};
