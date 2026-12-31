import { hasConfirmedTests } from './pr-check.ts';

if (hasConfirmedTests(process.env['PR_BODY'] ?? '')) {
  process.stdout.write('The box under Testing is ticked.\n');
} else {
  process.stderr.write('The box under Testing is missing or not ticked. Run `pnpm test`, and tick it in the pull request description once all tests pass. This check then runs again by itself.\n');
  process.exitCode = 1;
}
