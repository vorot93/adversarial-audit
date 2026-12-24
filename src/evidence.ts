// --no-replace-objects: refs/replace would substitute evidence content while
// IDs and object types still match, silently defeating pinned-revision checks.
const git = 'git --no-pager --no-lazy-fetch --no-replace-objects ';
const objectID = /^(?:[a-fA-F0-9]{40}|[a-fA-F0-9]{64})$/;

function segment(value: string) {
  return value !== '.' && value !== '..' && /^[a-zA-Z0-9._-]+$/.test(value);
}

function gitCommand(command: string) {
  if (!command.startsWith(git)) return false;
  const args = command.slice(git.length);
  if (args === 'rev-parse --verify HEAD' || args === 'rev-parse --show-toplevel') return true;
  if (args.startsWith('cat-file -t ')) return objectID.test(args.slice('cat-file -t '.length));
  if (!args.startsWith('cat-file blob ')) return false;
  const [revision, path, extra] = args.slice('cat-file blob '.length).split(':');
  // Committed .env files mirror the read tool's ask rules: only the example
  // form is open evidence.
  return extra === undefined && (revision === 'HEAD' || objectID.test(revision))
    && path !== undefined && path.split('/').every(segment) && !envProtected(path);
}

function envProtected(path: string) {
  const basename = path.split('/').pop() ?? '';
  // Mirror the read tool's *.env / *.env.* ask rules (only *.env.example is
  // open). Case-insensitive to fail safe on case-sensitive filesystems, where
  // the host's read matching is stricter on some platforms only.
  return /\.env(\..+)?$/i.test(basename) && !/\.env\.example$/i.test(basename);
}

// Check the original tool input before the host can discard unknown fields.
export function isEvidenceInput(input: unknown): boolean {
  if (!input || typeof input !== 'object' || Array.isArray(input)
    || !('command' in input) || typeof input.command !== 'string'
    || ('background' in input && input.background !== false)
    || Object.keys(input).some(key => !['command', 'background', 'workdir'].includes(key))) return false;

  if (!('workdir' in input)) return gitCommand(input.command);
  const { command, workdir } = input;
  if (typeof workdir !== 'string' || !workdir.startsWith('/') || !command.startsWith('sha256sum -- ')) return false;
  // Device, proc and sysfs paths can block forever or read unintended streams.
  if (/^\/(?:dev|proc|sys)(?:\/|$)/.test(workdir)) return false;
  const file = command.slice('sha256sum -- '.length);
  // A lone hyphen selects stdin even after the end-of-options marker.
  return file !== '-' && segment(file) && (workdir === '/' || workdir.slice(1).split('/').every(segment));
}
