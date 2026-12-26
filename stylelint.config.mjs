const config = {
  rules: {
    'unit-disallowed-list': ['px'],
    'color-no-invalid-hex': true,
    'color-named': 'never',
    'block-no-empty': true,
    'declaration-block-no-duplicate-properties': [
      true,
      { ignore: ['consecutive-duplicates-with-different-values'] },
    ],
    'property-no-unknown': true,
    'string-no-newline': true,
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'declaration-property-value-no-unknown': true,
  },
};
export default config;
