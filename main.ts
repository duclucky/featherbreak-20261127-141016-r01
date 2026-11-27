import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, readGameTree } from './vendor/makefun-game.ts';

const project = realpathSync(dirname(fileURLToPath(import.meta.url)));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const textBudget = 160 * 1024;
const captureBudget = 256 * 1024;
const gameBudget = { game_max_files: 993, game_max_bytes: 48 * 1024 ** 2, game_path_max_bytes: 1000 };
const caps = { ...gameBudget, text_max_bytes: textBudget, screenshots: { max: 4, max_bytes: captureBudget } };

function insideProject(path: string): boolean {
  const pathFromProject = relative(project, path);
  return pathFromProject === '' || (!isAbsolute(pathFromProject) && pathFromProject !== '..' && !pathFromProject.startsWith('..' + sep));
}

function resolveExistingAncestor(path: string): string {
  if (existsSync(path)) return realpathSync(path);
  const up = dirname(path);
  if (up === path) throw new Error('Output root is not available');
  return resolve(resolveExistingAncestor(up), relative(up, path));
}

function listCaptures(source: string): string[] {
  const captures = readdirSync(source).sort();
  if (captures.length < 3 || captures.length > 4) throw new Error('Expected three or four native captures');
  for (const name of captures) {
    if (!/^[a-z0-9_][a-z0-9_.-]{0,121}\.(?:png|jpe?g)$/i.test(name)) throw new Error('Unsafe capture name: ' + name);
    const stat = lstatSync(join(source, name));
    if (!stat.isFile() || stat.size > captureBudget) throw new Error('Invalid capture size or file type: ' + name);
  }
  return captures;
}

function handIn(): void {
  const safeDestination = resolveExistingAncestor(destination);
  if (insideProject(safeDestination)) throw new Error('Set an empty output directory outside the repository');
  if (existsSync(safeDestination) && readdirSync(safeDestination).length) throw new Error('Output must be empty');

  const playRoot = join(project, 'game');
  const photoRoot = join(project, 'screenshots');
  const tree = readGameTree(playRoot, gameBudget);
  const captures = listCaptures(photoRoot);
  if (tree.count + captures.length + 3 > 1000) throw new Error('Too many output entries');
  mkdirSync(safeDestination, { recursive: true });
  const playOut = join(safeDestination, 'game'), photoOut = join(safeDestination, 'screenshots');
  mkdirSync(playOut);
  mkdirSync(photoOut);
  for (const path of tree.directories) mkdirSync(join(playOut, path), { recursive: true });
  for (const { path } of tree.files) copyFileSync(join(playRoot, path), join(playOut, path));
  for (const name of captures) copyFileSync(join(photoRoot, name), join(photoOut, name));
  const dossier = buildDossier(safeDestination, caps);
  if (dossier.byteLength > 1536 * 1024) throw new Error('Dossier exceeds 1.5 MiB');
  const captureSize = captures.reduce((total, name) => total + lstatSync(join(photoOut, name)).size, 0);
  if (tree.totalBytes + captureSize + dossier.byteLength > 64 * 1024 ** 2) throw new Error('Output exceeds 64 MiB');
  writeFileSync(join(safeDestination, 'dossier.json'), dossier, { flag: 'wx' });
}

handIn();
