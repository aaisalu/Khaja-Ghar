import eslint from "@eslint/js"
import tseslint from "typescript-eslint"
import prettier from "eslint-config-prettier"
import globals from "globals"

export default tseslint.config(
	// Base config
	{
		languageOptions: {
			parserOptions: {
				project: "./tsconfig.eslint.json",
			},
			globals: {
				...globals.node,
				...globals.browser,
			},
		},
	},

	// Recommended base
	eslint.configs.recommended,

	// TypeScript recommended + stylistic
	...tseslint.configs.strictTypeChecked,
	...tseslint.configs.stylisticTypeChecked,

	// Prettier disables conflicting rules
	prettier,

	// Custom rules
	{
		rules: {
			// TypeScript-specific rules
			"@typescript-eslint/consistent-type-assertions": [
				"error",
				{ assertionStyle: "never" },
			],
			"@typescript-eslint/class-methods-use-this": [
				"error",
				{
					ignoreClassesThatImplementAnInterface: true,
					ignoreOverrideMethods: true,
				},
			],
			"@typescript-eslint/consistent-type-exports": "error",
			"@typescript-eslint/consistent-type-imports": [
				"error",
				{ fixStyle: "separate-type-imports" },
			],
			"@typescript-eslint/default-param-last": "error",
			"@typescript-eslint/explicit-member-accessibility": [
				"error",
				{ accessibility: "no-public" },
			],
			"@typescript-eslint/method-signature-style": "error",
			"@typescript-eslint/no-import-type-side-effects": "error",
			"@typescript-eslint/no-unnecessary-qualifier": "error",
			"@typescript-eslint/no-useless-empty-export": "error",
			"@typescript-eslint/prefer-nullish-coalescing": [
				"error",
				{ ignorePrimitives: true },
			],
			"@typescript-eslint/prefer-readonly": "error",
			"@typescript-eslint/prefer-regexp-exec": "error",
			"@typescript-eslint/promise-function-async": [
				"error",
				{ checkArrowFunctions: false },
			],
			"@typescript-eslint/require-array-sort-compare": "error",
			"@typescript-eslint/restrict-template-expressions": [
				"error",
				{
					allowBoolean: true,
					allowNullish: true,
					allowNumber: true,
					allowRegExp: true,
				},
			],
			"@typescript-eslint/return-await": "error",
			"@typescript-eslint/sort-type-constituents": "error",
			"@typescript-eslint/switch-exhaustiveness-check": "error",

			// JS rules
			"func-style": ["error", "declaration"],
			"no-console": ["warn", { allow: ["warn", "error"] }],
			"no-debugger": "error",

			// Import rules
			"import/order": [
				"error",
				{
					groups: [
						"builtin",
						"external",
						"internal",
						"parent",
						"sibling",
						"index",
						"object",
						"type",
					],
					"newlines-between": "always",
					alphabetize: { order: "asc", caseInsensitive: true },
				},
			],
			"import/no-extraneous-dependencies": [
				"error",
				{
					devDependencies: [
						"**/*.test.ts",
						"**/*.spec.ts",
						"**/test/**",
						"vitest.config.ts",
					],
				},
			],

			// Unused imports and vars
			"unused-imports/no-unused-imports": "error",
			"unused-imports/no-unused-vars": [
				"warn",
				{
					vars: "all",
					varsIgnorePattern: "^_",
					args: "after-used",
					argsIgnorePattern: "^_",
				},
			],
		},
	},

	// Ignore patterns
	{
		ignores: [
			"**/*.test.ts",
			".pnpm-store/",
			"coverage/",
			"dist/",
			"docs/",
			"node_modules/",
			"package-lock.json",
		],
	},
)
