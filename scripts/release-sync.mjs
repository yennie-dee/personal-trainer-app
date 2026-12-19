import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {realpathSync} from 'node:fs';

// Each checkout carries its own destination. Never push to a substituted remote.
const repository = 'yennie-dee/personal-trainer-app';
const git = (...args) => execFileSync('git', args, {encoding: 'utf8'}).trim();
const run = (command, ...args) => execFileSync(command, args, {stdio: 'inherit'});
const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
process.chdir(root);

function snapshot() {
  if (realpathSync(git('rev-parse', '--show-toplevel')) !== root) {
    throw Error('Run from the original project repository.');
  }
  const branch = git('symbolic-ref', '--quiet', 'HEAD').slice('refs/heads/'.length);
  if (process.argv[2] !== 'preview' && branch !== 'main') throw Error('Deploy production from main.');
  if (git('status', '--porcelain=v1', '--untracked-files=all')) {
    throw Error('Review and commit the intended changes before deploying.');
  }
  const allowed = ['git@github.com:', 'https://github.com/'].map(prefix => prefix + repository);
  for (const flags of [[], ['--push']]) {
    const url = git('remote', 'get-url', ...flags, '--all', 'origin');
    if (!allowed.includes(url.replace(/\.git$/, ''))) throw Error('Expected one GitHub origin for ' + repository);
  }
  return {branch, commit: git('rev-parse', 'HEAD')};
}

const {branch, commit} = snapshot();
const ref = 'refs/heads/' + branch;
function unchanged() {
  const current = snapshot();
  if (current.commit !== commit || current.branch !== branch) throw Error('Source changed during release.');
}

run('npm', 'run', 'build');
unchanged();

run('git', 'push', '--no-follow-tags', 'origin', commit + ':' + ref);
const remote = git('ls-remote', '--exit-code', '--heads', 'origin', ref);
if (remote !== commit + '\t' + ref) throw Error('GitHub does not have the tested revision.');
unchanged();
console.log('Verified GitHub backup', repository, branch, commit);
