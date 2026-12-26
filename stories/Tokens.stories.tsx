import source from '../app/tokens.css?raw';
import type { CSSProperties } from 'react';

const tokens = [...source.matchAll(/(?:(@media[^{]+)\{\s*)?:root\s*\{([^}]*)\}/g)].flatMap(
  ([, media, block]) =>
    [...block.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map(([, name, value]) => [
      name,
      value.trim(),
      media?.trim() ?? 'По умолчанию',
    ]),
);
function sample(name: string, value: string): CSSProperties {
  const token = 'var(' + name + ')';
  if (/shadow/.test(name)) return { boxShadow: token };
  if (/radius/.test(name)) return { background: 'var(--orange)', borderRadius: token };
  if (/^(#|rgb|hsl|white|black|color-mix|linear-gradient)/.test(value)) return { background: token };
  if (/space|^--s\d/.test(name)) return { width: token, background: 'var(--ink)' };
  return {};
}
function Catalogue() {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <caption>АЛГА · Переменные из app/tokens.css</caption>
        <thead>
          <tr>
            <th>Токен</th>
            <th>Значение</th>
            <th>Условие</th>
            <th>Образец</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map(([name, value, media]) => (
            <tr key={name + media}>
              <td>
                <code>{name}</code>
              </td>
              <td>{value}</td>
              <td>{media}</td>
              <td>
                <div
                  style={{ height: 'var(--target)', width: 'var(--target)', ...sample(name, value) }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const config = { title: 'АЛГА/Токены', component: Catalogue };
export const All = {};
export default config;
