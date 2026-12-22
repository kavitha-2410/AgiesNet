import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

const apiProc = spawn(npxCmd, ['tsx', 'server/index.ts'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
  env: {...process.env, API_PORT: '4000'},
});

const viteProc = spawn(npxCmd, ['vite', '--port=3000', '--host=0.0.0.0'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
  env: process.env,
});

function shutdown(signal) {
  if (!apiProc.killed) apiProc.kill(signal);
  if (!viteProc.killed) viteProc.kill(signal);
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

viteProc.on('exit', (code) => {
  if (!apiProc.killed) apiProc.kill();
  process.exit(code ?? 0);
});

apiProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[CyberShield] API server exited with code ${code}`);
  }
});
