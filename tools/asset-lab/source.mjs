import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'acorn';

export const sources = () =>
  readdirSync('src', { recursive: true })
    .filter((f) => f.endsWith('.js'))
    .sort();
export const images = readdirSync('art')
  .filter((f) => f.endsWith('.webp'))
  .map((f) => f.slice(0, -5));
export const read = (name) => readFileSync(name, 'utf8');
export function residents() {
  return JSON.stringify(
    Object.fromEntries(
      readdirSync('docs/people').flatMap((f) => {
        if (f === 'ruth.md' || !f.endsWith('.md')) return [];
        const data = read('docs/people/' + f).match(/<!-- keepsake (\[.*\]) -->/);
        return data ? [[f.slice(0, -3), JSON.parse(data[1])]] : [];
      }),
    ),
  );
}
export function functions(text) {
  const ast = parse(text, { ecmaVersion: 'latest', sourceType: 'module', locations: true, preserveParens: true });
  const result = [];
  for (const statement of ast.body) {
    const node = statement.declaration ?? statement;
    if (node.type === 'FunctionDeclaration') result.push([node.id.name, node]);
    if (node.type === 'VariableDeclaration')
      for (const d of node.declarations)
        if (d.id.name && ['ArrowFunctionExpression', 'FunctionExpression'].includes(d.init?.type))
          result.push([d.id.name, d.init]);
  }
  return result;
}
