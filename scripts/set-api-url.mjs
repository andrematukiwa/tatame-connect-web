// Grava a URL da API no environment.prod.ts antes do build.
// Na Vercel, defina a variável API_URL (ex.: https://tatame-connect-service-teste.onrender.com).
// Sem API_URL, o arquivo fica como está.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../src/environments/environment.prod.ts', import.meta.url);
const apiUrl = (process.env.API_URL ?? '').trim().replace(/\/+$/, '');

if (!apiUrl) {
  console.warn('[set-api-url] API_URL não definida; environment.prod.ts mantido.');
  process.exit(0);
}

if (!/^https?:\/\/[^\s'"`]+$/.test(apiUrl)) {
  console.error(`[set-api-url] API_URL inválida: ${apiUrl}`);
  process.exit(1);
}

const source = readFileSync(file, 'utf8');
const updated = source.replace(/apiUrl:\s*'[^']*'/, `apiUrl: '${apiUrl}'`);

if (updated === source && !source.includes(`apiUrl: '${apiUrl}'`)) {
  console.error('[set-api-url] Não encontrei apiUrl em environment.prod.ts.');
  process.exit(1);
}

writeFileSync(file, updated);
console.log(`[set-api-url] apiUrl = ${apiUrl}`);
