// Development only. Expose local builders to the viewer without publishing an
// API from every street and room file or changing the production bundle.
import { relative, resolve } from 'node:path';
import { read } from './source.mjs';

export function builders(keys, { audit = false } = {}) {
  const files = new Map();
  function index() {
    files.clear();
    for (const key of typeof keys === 'function' ? keys() : keys) {
      const [file, name] = key.split('#');
      if (!files.has(file)) files.set(file, new Set());
      files.get(file).add(name);
    }
  }
  return {
    name: 'asset-builders',
    setup(b) {
      b.onStart(index);
      b.onResolve({ filter: /^studio:builders$/ }, () => ({ path: 'builders', namespace: 'studio' }));
      b.onLoad({ filter: /.*/, namespace: 'studio' }, () => {
        const imports = [],
          table = [];
        for (const [file, names] of files) {
          const alias = 'local' + imports.length;
          imports.push('import {__studio as ' + alias + '} from "./' + file + '.js";');
          for (const name of names) table.push(JSON.stringify(file + '#' + name) + ':' + alias + '.' + name);
        }
        return {
          contents: imports.join('\n') + '\nexport default {' + table.join(',') + '}',
          resolveDir: resolve('src'),
        };
      });
      b.onLoad({ filter: /\.js$/ }, ({ path }) => {
        const file = relative('src', path).slice(0, -3);
        if (!files.has(file) && !['render', 'touch'].includes(file)) return;
        let contents = read(path);
        if (files.has(file))
          contents +=
            '\nexport const __studio={' +
            [...files.get(file)]
              .map((name) => name + ':typeof ' + name + '==="function"?' + name + ':null')
              .join(',') +
            '};';
        if (file === 'touch') contents += '\nexport {objects as studioActions};';
        if (file === 'render') {
          contents += '\nexport {mechanisms as studioClocks, common as studioLighting, redraw as studioRedraw}; export function studioSeed(value){seed=value;}';
          if (audit)
            contents +=
              '\nexport {batches}; export function reset(){motion=held=current=null;frame.identity();batches.clear();mechanisms.length=handles.length=sections.length=solids.length=0;scene.clear()}';
        }
        return { contents };
      });
    },
  };
}

// Include dependencies referenced inside a recorded argument, such as the
// clock face factory passed into individual clock cases.
export function dependencies(args) {
  if (!args || typeof args !== 'object') return [];
  if (args.$builder) return [args.$builder];
  return Object.values(args).flatMap(dependencies);
}
