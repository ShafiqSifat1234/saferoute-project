# Team workflow (Configuration Management)

## Branches
- `main` – stable, reviewed code only. Nobody pushes directly to `main`.
- `feature/<short-name>` – one branch per task (e.g. `feature/php-duplicate-check`).
- `fix/<short-name>` for bug fixes, `docs/<short-name>` for documentation.

## Daily routine
```
git checkout main && git pull origin main
git checkout -b feature/short-name
# work, then:
git add <files> && git commit -m "Add duplicate check to report queue"
git push -u origin feature/short-name      # then open a pull request on GitHub
```

## Commit messages
Short, present tense, say what changed: `Fix overdue flag for High priority`. Reference an issue with `Fixes #12`.

## Pull requests
1. Fill in the template, including test evidence.
2. At least one teammate reviews and approves (comment on lines with the + button).
3. Tests must pass (GitHub Actions). Then merge, delete the branch, and everyone runs `git pull origin main`.

## Merge conflicts
`git pull origin main` into your branch, fix the `<<<<<<<` markers, run the tests, `git add`, `git commit`, `git push`.

## Never commit
`php-version/config.php`, passwords, tokens, or real personal data. If it happens, change the secret immediately.
