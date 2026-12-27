import { readdirSync, statSync } from 'node:fs';
import { basename, dirname, sep } from 'node:path';
import { finish, runIfMain } from './cli.mjs';
import { readMap } from './map.mjs';

const MAX_FILES_PER_FOLDER = 12;
const MIN_FILES_PER_SUBFOLDER = 3;
const GRAB_BAGS = new Set(['utils', 'helpers', 'misc', 'common']);

// Returns the problems of the tree at root, as the project's shape rules state them.
// An empty list means the tree holds.
export function checkStructure(root) {
  const { folders, areas } = readMap(root);
  const files = listFiles(root, 'src');
  const problems = [];

  for (const file of files) {
    if (!isOwned(file, folders, areas)) {
      problems.push(`${file} is not in a folder or section area named in the map`);
    }
    if (file.split('/').some((part) => GRAB_BAGS.has(part))) {
      problems.push(`${file} is in a grab-bag folder`);
    }
    if (basename(file, extension(file)) === basename(dirname(file))) {
      problems.push(`${file} repeats its folder name`);
    }
  }

  for (const folder of foldersOf(files)) {
    const direct = files.filter((file) => dirname(file) === folder);
    if (direct.length > MAX_FILES_PER_FOLDER) {
      problems.push(
        `${folder} holds ${direct.length} files, at most ${MAX_FILES_PER_FOLDER} allowed`,
      );
    }
    if (isSubfolder(folder) && direct.length < MIN_FILES_PER_SUBFOLDER) {
      problems.push(
        `${folder} holds ${direct.length} files, at least ${MIN_FILES_PER_SUBFOLDER} needed`,
      );
    }
  }
  return problems;
}

// A file is owned when it sits in a folder of the map, or in a section area the map names.
function isOwned(file, folders, areas) {
  const [, kind, name] = file.split('/');
  if (kind === 'sections') {
    return areas.includes(name);
  }
  return folders.includes(kind);
}

// A subfolder lies below a mapped folder. A section area and a route folder under src/app/
// are not subfolders: the map names the first, and the app router the second.
function isSubfolder(folder) {
  const parts = folder.split('/');
  if (parts.length < 3 || parts[1] === 'app') {
    return false;
  }
  return !(parts.length === 3 && parts[1] === 'sections');
}

function foldersOf(files) {
  const folders = new Set();
  for (const file of files) {
    let folder = dirname(file);
    while (folder.startsWith('src')) {
      folders.add(folder);
      folder = dirname(folder);
    }
  }
  return [...folders];
}

function extension(file) {
  const dot = file.lastIndexOf('.');
  return dot === -1 ? '' : file.slice(dot);
}

function listFiles(root, dir) {
  return readdirSync(`${root}/${dir}`).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(`${root}/${path}`).isDirectory()) {
      return listFiles(root, path);
    }
    return [path.split(sep).join('/')];
  });
}

runIfMain(import.meta.url, () => {
  finish('modules', checkStructure(process.argv[2] ?? '.'));
});
