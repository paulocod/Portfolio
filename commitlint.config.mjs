export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-empty': [2, 'always'],
    'footer-empty': [2, 'always'],
    'subject-case': [0],
    'header-max-length': [1, 'always', 100],
  },
}
