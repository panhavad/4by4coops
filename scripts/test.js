import { spawn } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';

const report = new URL('../test-report.txt', import.meta.url);
writeFileSync(report, `Ridgeline 4x4 local test report\nStarted: ${new Date().toISOString()}\nCommand: node --test --test-reporter=tap test/\n\n`);
const runner = spawn(process.execPath, ['--test', '--test-reporter=tap', 'test/'], {
  stdio: ['inherit', 'pipe', 'pipe'],
});
runner.stdout.on('data', (chunk) => {
  process.stdout.write(chunk);
  appendFileSync(report, chunk);
});
runner.stderr.on('data', (chunk) => {
  process.stderr.write(chunk);
  appendFileSync(report, chunk);
});
runner.on('error', (error) => {
  console.error('Test runner failed:', error);
  appendFileSync(report, `\nTest runner failed: ${error.message}\n`);
  process.exitCode = 1;
});
runner.on('close', (code, signal) => {
  appendFileSync(report, `\nExit code: ${code ?? 1}${signal ? ` (${signal})` : ''}\n`);
  process.exitCode = code ?? 1;
});
