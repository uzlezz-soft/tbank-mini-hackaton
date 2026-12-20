# Repository instructions

Apply these rules to new work throughout the repository. Keep changes focused on the requested behavior. The starter forecast is an example, not a reason to put new features in the entry points. Create folders as needed, not in advance.

## Keep it simple

- Make the smallest change that does the job. Every changed line traces to the request; leave neighbouring code, names and formatting alone.
- Add a class, interface, file, layer or config option only for a second real use or when the task asks for it, never "for later". No interface with a single implementation, no base class for one subclass, no options object for one value.
- Split a file only when the result is shorter and clearer, not just smaller pieces.
- Validate at the edges (HTTP requests, external APIs, configuration) and trust the code inside. Do not guard against cases that cannot happen.
- Add a NuGet or npm package only when it replaces substantial code; name it and the reason in the report.
- No commented-out code and no comments that restate the code; use a better name or a named local instead.
- Before reporting, reread the diff: if it could be half as long, or touches files the task does not need, cut it.

## Backend: modular monolith with vertical slices

Keep one .NET 10 ASP.NET Core application and one deployment. Organize code by business capability first, then by use case. For example, a transfer creation endpoint belongs in `Backend/Modules/Transfers/Features/CreateTransfer/`.

- Keep `Program.cs` focused on startup, middleware, module registration and route mapping. Each module registers its own dependencies and Minimal API routes.
- Keep the endpoint, request, response, validation, handler and use-case-specific data access together in the slice. A small slice can be one file. Do not create application-wide controller, service or repository layers.
- Keep HTTP concerns in the endpoint. Put business rules in testable functions or domain types. Share rules across slices inside their owning module only when needed.
- Each module owns its data, including its PostgreSQL tables and migrations. Never query another module's tables or import its internal types. Call an explicit in-process contract exposed by the owning module instead. Keep dependencies acyclic.
- Prefer direct calls and built-in dependency injection. Do not introduce a mediator, generic repository, message bus or separate service just to implement a slice.

## Frontend: feature-based React

Use the existing React, JavaScript, Vite and CSS stack. Organize around user tasks rather than mirroring every backend endpoint.

- Keep `Frontend/src/main.jsx` for mounting the app. Compose screens from features in `Frontend/src/features/<feature>/`. Keep components, hooks, API calls, styles and tests close to the feature that owns them.
- Prefer functional components, local state and derived values. Lift state to the nearest common parent when needed. Avoid global stores by default.
- Move reusable UI or utilities into `Frontend/src/shared/` only after multiple features need them. Do not reach into another feature's internals.
- Use relative URLs with `fetch`, check `response.ok`, and handle loading, empty and error states. Keep the Vite development proxy aligned with backend routes. Use semantic HTML and labeled controls.

## Lightweight unit tests

- Write or update unit tests with every new or changed business rule, validation rule or nontrivial UI transformation. For a bug fix, add a focused regression case that fails before the fix. Documentation and styling-only changes do not need tests.
- Usually one happy path and one meaningful boundary or failure case are enough. Assert observable results, not private methods or call sequences. Avoid boilerplate tests for DTOs, framework wiring or static markup.
- Keep tests deterministic and runnable in seconds without Docker, a database, network access, a browser or sleeps. Pass in fixed times and values. Prefer pure functions and small hand-written fakes over mocking frameworks.
- Backend: when adding the first tests, use one sibling `Backend.Tests/` project referencing `Backend/Backend.csproj`. Include it in `Backend/Backend.slnx` and mirror module and slice names. Do not compile test sources into the web app.
- Frontend: colocate `*.test.js` with plain JavaScript logic. Use Node's built-in `node:test` and `node:assert/strict` with `node --test`. Extract logic from JSX rather than setting up a DOM just to test a calculation.

## Doing the work

- Name only what you have seen: a type, route, file or package goes into code or an answer only after it showed up in this session; otherwise check it or mark it as an assumption.
- When scope or expected behaviour is unclear, ask one question before the work. If nobody can answer quickly, build the simplest version and state the assumption in the report.
- Wired, not just written: a new slice is registered by its module and its routes are mapped; a new feature is reachable from a screen.
- After three failed attempts at the same failure, stop and report what you tried and the next idea instead of guessing again.
- Commit completed work on the current branch without waiting for the user to ask, unless instructed otherwise. Do not push unless requested.
- Run `git status` before committing, stage only your changes by explicit path, and review the staged diff. Leave unrelated work untouched.

## Verification and secrets

Run relevant checks from the repository root. Report the changed files, the essence in one or two sentences, what passed, what could not be run and why, and open questions. A build alone is not a test run.

- Run the relevant tests once when the feature is complete, not after each edit or again before committing. If a test fails, fix the issue and rerun only the affected tests.
- Backend: `dotnet test Backend/Backend.slnx` builds and tests the solution. Use `dotnet build Backend/Backend.slnx` for build-only checks.
- Frontend: `cd Frontend`, then `npm ci`, `npm run build` and, once tests exist, `node --test`.
- Compose changes: `docker compose config --quiet`. For a full-stack check, run `docker compose up --build -d` and verify the affected UI and API on the configured port (default `8080`).
- Never commit or print `.env` values. Document new settings in `.example.env` without secrets. Keep credentials out of React, `VITE_*` variables, build arguments and images.