# Contributing to Aria

First off, thank you for considering contributing to Aria! It's people like you that make Aria such a great tool.

## How to Contribute

### Reporting Bugs

- Ensure the bug was not already reported by searching on GitHub under [Issues](https://github.com/sundar-prakash/aria/issues).
- If you're unable to find an open issue addressing the problem, open a new one. Be sure to include a title and clear description, as much relevant information as possible, and a code sample or an executable test case demonstrating the expected behavior that is not occurring.

### Suggesting Enhancements

- Open a new issue and choose the appropriate label.
- Provide a clear and detailed explanation of the feature you want and why it's important to add.

### Pull Requests

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes (`npm run test`).
5. Make sure your code lints (`npm run lint`).
6. Issue that pull request!

## Local Development

1. Clone your fork:
   ```bash
   git clone https://github.com/your-username/aria.git
   cd aria
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup environment variables by copying `.env.example` to `.env.local` and adding the required values.

4. Start the development server:
   ```bash
   npm run dev
   ```

## Coding Guidelines

- We use ESLint and Prettier. Please make sure your code passes formatting and linting.
- Prefer explicit typings over implicit any in TypeScript.
- Write modular, reusable components.

Thank you for contributing!
