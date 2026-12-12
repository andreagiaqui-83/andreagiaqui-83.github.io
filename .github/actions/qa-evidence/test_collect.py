"""Run with python3 -B .github/actions/qa-evidence/test_collect.py."""
import json
from pathlib import Path
import tempfile
import unittest

import collect


class Evidence(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.reports = self.root / 'site-audit'
        self.reports.mkdir()
        self.env = dict(RUNNER_TEMP=temp.name, GITHUB_EVENT_NAME='push', QA_MODE='summary',
                        QA_REVISION='abc', QA_LABEL='test', QA_RESULT='success', QA_REPORTS='site-audit',
                        GITHUB_OUTPUT=str(self.root / 'outputs'), GITHUB_STEP_SUMMARY=str(self.root / 'summary'))

    def test_retention(self):
        for event in ('push', 'pull_request', 'workflow_run', 'workflow_dispatch'):
            for mode in ('summary', 'temporary', 'approval', 'unknown'):
                self.assertEqual(collect.retention('cancelled', event, mode), 0)
                self.assertEqual(collect.retention('failure', event, mode), 3)
                expected = {'temporary': 1, 'approval': 7}.get(mode, 0) if event == 'workflow_dispatch' else 0
                self.assertEqual(collect.retention('success', event, mode), expected)

    def test_success_only_generates_summary(self):
        (self.reports / 'local-audit.json').write_text('{"pages":[{}],"issues":[]}')
        collect.main(self.env)
        self.assertIn('1 pages', (self.root / 'summary').read_text())
        self.assertFalse((self.root / 'outputs').exists())
        self.assertFalse(list(self.root.glob('qa-evidence-*')))

    def test_failure_deduplication_and_exclusions(self):
        for name in ('local.png', 'live.png', 'install.exe', 'archive.zip', 'downloaded-guide.html',
                     '.env', 'unexpected.txt', 'package.html.download', '.hidden.png'):
            (self.reports / name).write_bytes(b'test')
        for folder in ('node_modules', 'build', 'downloads', 'dist', '.git'):
            (self.reports / folder).mkdir()
            (self.reports / folder / 'ignored.json').write_text('{}')
        (self.root / 'private.json').write_text('private')
        (self.reports / 'outside.json').symlink_to(self.root / 'private.json')
        (self.reports / 'elsewhere').symlink_to(self.root, target_is_directory=True)
        (self.reports / 'local-audit.json').write_text('{')
        collect.main(dict(self.env, QA_RESULT='failure'))
        meta = dict(line.split('=', 1) for line in (self.root / 'outputs').read_text().splitlines())
        self.assertEqual(meta['days'], '3')
        dest = Path(meta['bundle'])
        self.assertEqual({p.name for p in (dest / 'site-audit').iterdir()}, {'live.png', 'local-audit.json'})
        self.assertEqual(json.loads((dest / 'duplicates.json').read_text()), {'site-audit/local.png':'site-audit/live.png'})

    def test_no_diagnostics_and_required_reports(self):
        collect.main(dict(self.env, QA_RESULT='failure'))
        self.assertFalse((self.root / 'outputs').exists())
        with self.assertRaises(SystemExit):
            collect.main(dict(self.env, QA_REPORTS='audit-results'))
        with self.assertRaises(ValueError):
            list(collect.select(self.root, ['../secrets']))

    def test_manual_evidence(self):
        (self.reports / 'desktop.report.html').write_text('report')
        collect.main(dict(self.env, GITHUB_EVENT_NAME='workflow_dispatch', QA_MODE='temporary'))
        self.assertIn('days=1', (self.root / 'outputs').read_text())

    def test_comparison_summary(self):
        for stage in ['before', 'after']:
            folder = self.root / 'performance-proof' / stage
            folder.mkdir(parents=True)
            row = dict(route='/ag-cad-tools/', device='desktop', scores={'performance':95},
                       metrics={'largest-contentful-paint':1251.2})
            (folder/'summary.json').write_text(json.dumps({'reports':[row]}))
        collect.main(dict(self.env, QA_REPORTS='performance-proof'))
        text = (self.root / 'summary').read_text()
        self.assertIn('before | /ag-cad-tools/ | desktop | 95', text)
        self.assertIn('after | /ag-cad-tools/ | desktop | 95', text)
        self.assertIn('1251', text)


if __name__ == '__main__':
    unittest.main()
