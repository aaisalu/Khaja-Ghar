export default {
  // Basic formatting
  semi: true,
  trailingComma: 'es5',
  singleQuote: true,
  printWidth: 80,
  tabWidth: 2,
  useTabs: false,

  // JSX
  jsxSingleQuote: true,

  // Object formatting
  bracketSpacing: true,
  bracketSameLine: false,

  // Arrow functions
  arrowParens: 'avoid',

  // Prose
  proseWrap: 'preserve',

  // HTML
  htmlWhitespaceSensitivity: 'css',

  // End of line
  endOfLine: 'lf',

  // Quotes in objects
  quoteProps: 'as-needed',

  // Embedded languages
  embeddedLanguageFormatting: 'auto',

  // File overrides
  overrides: [
    {
      files: '*.json',
      options: {
        printWidth: 120,
      },
    },
    {
      files: '*.md',
      options: {
        proseWrap: 'always',
        printWidth: 100,
      },
    },
    {
      files: '*.yml',
      options: {
        singleQuote: false,
      },
    },
  ],
};