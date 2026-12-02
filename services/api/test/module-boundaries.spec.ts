import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/**
 * Límites entre módulos: un módulo solo puede importar de otro a través de su `index.ts`.
 * Así ningún módulo usa el repositorio o las tablas de otro (por ejemplo, saltarse la puerta de consentimiento).
 */
const SRC = join(__dirname, '..', 'src');
const MODULES = ['auth', 'identity', 'consent', 'audit'];
const SHARED = ['common', 'config', 'database'];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith('.ts') ? [path] : [];
  });
}

describe('límites entre módulos', () => {
  const violations: string[] = [];
  for (const file of files(SRC)) {
    const owner = relative(SRC, file).split(sep)[0]!;
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/from '(\.{1,2}\/[^']+)'/g)) {
      const target = relative(SRC, join(file, '..', match[1]!)).split(sep);
      const targetModule = target[0]!;
      if (targetModule === owner || SHARED.includes(targetModule) || !MODULES.includes(targetModule)) {
        continue;
      }
      if (target.length > 1) {
        violations.push(`${relative(SRC, file)} importa ${match[1]} (usa '../${targetModule}')`);
      }
    }
  }

  it('ningún módulo importa el interior de otro', () => {
    expect(violations).toEqual([]);
  });

  it('solo el módulo de consentimiento escribe en health.consent_record', () => {
    const writers = files(SRC)
      .filter((file) => !file.endsWith('.spec.ts'))
      .filter((file) => readFileSync(file, 'utf8').includes("insertInto('health.consent_record')"))
      .map((file) => relative(SRC, file));
    expect(writers).toEqual([join('consent', 'consent.repository.ts')]);
  });
});
