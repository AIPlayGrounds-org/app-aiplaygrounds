import importlib.util
import pathlib
import unittest

spec = importlib.util.spec_from_file_location(
    "backup_repository", pathlib.Path(__file__).parents[1] / "scripts/backup-repository.py"
)
backup = importlib.util.module_from_spec(spec)
spec.loader.exec_module(backup)


class RetentionTest(unittest.TestCase):
    def test_only_verified_owned_files_are_candidates(self):
        files = [
            {"id": str(n), "createdTime": f"2026-01-0{n}T00:00:00Z",
             "appProperties": {"backupOwner": backup.OWNER, "verified": "true"}}
            for n in range(1, 6)
        ]
        files += [
            {"id": "foreign", "createdTime": "2020", "appProperties": {"verified": "true"}},
            {"id": "unfinished", "createdTime": "2020",
             "appProperties": {"backupOwner": backup.OWNER, "verified": "false"}},
        ]
        ordered = backup.verified_backups(files)
        self.assertEqual([x["id"] for x in ordered[:3]], ["5", "4", "3"])
        self.assertEqual([x["id"] for x in ordered[3:]], ["2", "1"])


if __name__ == "__main__":
    unittest.main()
