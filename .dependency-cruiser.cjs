module.exports = {
  forbidden: [
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    {
      name: 'domain-independent',
      severity: 'error',
      from: { path: '^(config|lib)/' },
      to: { path: '^(components|sections|app)/' },
    },
    {
      name: 'ui-independent',
      severity: 'error',
      from: { path: '^components/ui/' },
      to: { path: '^(app|sections)/' },
    },
    {
      name: 'server-only-mail',
      severity: 'error',
      from: { path: '^(components|sections)/' },
      to: { path: 'nodemailer|^app/api/' },
    },
  ],
  options: { tsConfig: { fileName: 'tsconfig.json' }, doNotFollow: { path: 'node_modules' } },
};
