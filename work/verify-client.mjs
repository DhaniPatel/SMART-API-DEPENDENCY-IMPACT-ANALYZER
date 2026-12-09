import fs from 'node:fs';
import path from 'node:path';
import { parse } from '../server/node_modules/@babel/parser/lib/index.js';

const sourceRoot = path.resolve(process.cwd(), 'client/src');
const files = [];

function collectFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collectFiles(entryPath);
    else if (/\.jsx?$/.test(entry.name)) files.push(entryPath);
  }
}

function resolveRelativeImport(filePath, specifier) {
  const basePath = path.resolve(path.dirname(filePath), specifier);
  return [basePath, `${basePath}.js`, `${basePath}.jsx`, path.join(basePath, 'index.jsx')].some(fs.existsSync);
}

collectFiles(sourceRoot);

for (const filePath of files) {
  const source = fs.readFileSync(filePath, 'utf8');
  parse(source, { sourceType: 'module', plugins: ['jsx'] });
  for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    if (match[1].startsWith('.') && !resolveRelativeImport(filePath, match[1])) {
      throw new Error(`Unresolved relative import "${match[1]}" in ${filePath}`);
    }
  }
}

console.log(`Client JSX syntax and relative imports passed for ${files.length} files.`);
