import { readFileSync, readdirSync } from 'node:fs';
import postcss from 'postcss';

const files = ['app', 'components', 'sections', 'lib', 'config'].flatMap((dir) =>
  readdirSync(dir, { recursive: true }).map((f) => dir + '/' + f),
);
const read = (f) => readFileSync(f, 'utf8');
const code = files
  .filter((f) => /\.(tsx?|mjs)$/.test(f))
  .map(read)
  .join('\n');
const css = files.filter((f) => f.endsWith('.css')).map((f) => [f, postcss.parse(read(f), { from: f })]);
const properties = new Set([...code.matchAll(/--[\w-]+/g)].map((m) => m[0]));
for (const [, root] of css)
  root.walkDecls((d) => {
    if (d.prop.startsWith('--')) properties.add(d.prop);
  });
const unused = process.argv[2] === 'unused';
const errors = new Set();
for (const [file, root] of css) {
  const report = (node, message) => errors.add(file + ':' + node.source.start.line + ' ' + message);
  if (unused) {
    const classes = new Set();
    root.walkRules((rule) => {
      for (const [, name] of rule.selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)) {
        if (classes.has(name)) continue;
        classes.add(name);
        if (!new RegExp('(?<![\\w-])' + name + '(?![\\w-])').test(code))
          report(rule, 'Ненайденный класс .' + name);
      }
    });
    continue;
  }
  root.walkDecls((d) => {
    const value = d.value.replace(/url\(.*?\)/g, '');
    for (const [, token] of value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g))
      if (!properties.has(token)) report(d, 'Не объявлен ' + token);
    if (file === 'app/tokens.css') return;
    if (
      /#[a-f\d]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|color)\(|(?<![\w-])(?:white|black|red|blue|green)\b/i.test(
        value,
      ) &&
      !value.includes('hsl(calc(var(--order)')
    )
      report(d, 'Цвет ' + value);
    if (
      /^(?:border(-[a-z]+)*-radius|font-size|gap|row-gap|column-gap|padding.*|margin.*|border-width)$/.test(
        d.prop,
      ) &&
      !/^(?:max|min|clamp|calc)\(/.test(value) &&
      /(?:^|\s)-?[.\d]+(?:rem|em)\b/.test(value)
    )
      report(d, d.prop + ' ' + value);
    if (d.important && !d.parent.parent.params?.includes('prefers-reduced-motion'))
      report(d, '!important');
  });
}
for (const message of errors) console.error(message);
if (errors.size) process.exitCode = 1;
