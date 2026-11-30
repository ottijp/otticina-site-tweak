import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

const eslintConfig = defineConfig([
  ...tseslint.configs.recommended,
  globalIgnores(['dist/**']),
  {
    rules: {
      'no-console': ['error', { allow: ['error'] }],
    },
  },
])

export default eslintConfig
