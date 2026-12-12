# Know-Me

Interactive command-line trivia quiz (`https://replit.com/@AayushGupta30/Know-Me`) modernized to run natively with Node.js built-in modules and zero external dependencies.

## Issues Fixed

- **Removed `readline-sync` dependency:** Switched to built-in `node:readline` so `node index.js` runs directly without installing packages and supports both interactive terminals and piped input cleanly.
- **Case-insensitive, whitespace-trimmed answer matching:** Answers like `"ddlj"` or `" blue "` now match `"DDLJ"` and `"Blue"`, while blank inputs fail safely.
- **UX & scoring fixes:** Added trailing spaces to prompts, `"Player"` fallback for blank names, total/percentage formatting (`score/total`), and expected-answer feedback on misses.
- **Package & test scaffolding:** Lowercased package name (`"know-me"`), added `"start"` and `"test"` scripts using `node --test`, added [`.gitignore`](.gitignore), and exported testable functions from [`index.js`](index.js).

## Usage

Requires **Node.js 18+**.

```bash
npm start
# or
node index.js
```

### Example Non-Interactive Run

```bash
printf "Aayush\nddlj\nblue\n" | node index.js
```

## Verification

```bash
npm test
```
