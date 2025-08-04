# Git Commit Guidelines

This project uses [Commitizen](https://github.com/commitizen/cz-cli) to enforce consistent commit messages.

## Making Commits

Instead of using `git commit` directly, use:

```bash
yarn commit
```

This will launch an interactive prompt to help format your commit message according to [Conventional Commits](https://www.conventionalcommits.org/) standards.

## Commit Format

The commit message follows this structure:

```
type(scope): subject
```

Where:
- **type**: The type of change (feat, fix, docs, style, refactor, test, chore)
- **scope**: The scope of the change (optional)
- **subject**: A short description of the change

## Examples

```
feat(auth): add JWT authentication
fix(api): correct user creation endpoint
docs(readme): update installation instructions
```

## Commit Types

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc)
- `refactor`: Code changes that neither fix bugs nor add features
- `test`: Adding or correcting tests
- `chore`: Changes to the build process or auxiliary tools 