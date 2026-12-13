# Astro Open Graph Inspector

## Project

An Astro Dev Toolbar extension for inspecting Open Graph
and Twitter Card metadata and previewing social media cards.

- Package: astro-og-inspector
- License: MIT
- Language: TypeScript

## Development principles

- Keep the implementation simple and maintainable.
- Prefer native browser APIs and official Astro APIs.
- Minimize dependencies.
- Avoid premature abstractions and overengineering.
- Consult current official documentation when necessary.
- Do not introduce new frameworks without approval.
- Keep development-only functionality out of production builds.

## Workspace

- astro-og-inspector — primary development repository.
- astro-playground — local integration testing environment.

Only access the repositories required for the current task.
Do not inspect unrelated projects.
Preserve existing user changes.

## Git and GitHub

The project owner manages all Git and GitHub operations.

- Read-only Git inspection is allowed.
- Do not stage, commit, push, merge or rebase.
- Do not create, switch or delete branches.
- Do not create or modify issues, pull requests, tags or releases.

## Design

Use Penpot MCP as a read-only design reference.

- File: UI Design
- Pages: Metadata Inspector, Social Card Previews

Follow the approved designs.
Do not modify Penpot files.
Do not introduce unapproved UI changes.

## Code quality

- Use strict TypeScript.
- Use descriptive names.
- Write code, comments and documentation in English.
- Keep comments focused on non-obvious decisions.
- Follow existing project conventions.
- Preserve accessibility and keyboard navigation.

## Verification

- Run checks relevant to the current task.
- Avoid redundant inspections and repeated builds.
- Verify runtime behavior when applicable.
- Never claim that an unperformed test passed.

## Task boundaries

- Implement only the requested scope.
- Discuss significant architectural changes before implementation.
- Avoid unrelated refactoring.
- Report changed files, verification results and known limitations.