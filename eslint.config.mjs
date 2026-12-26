import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'wordpress-theme/**/*', 'wordpress-plugin/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
