<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## Project rules
- Frontend-only demo: all data is sample data in `src/data/` (records in `mock.ts`, derived values in `selectors.ts`, role menus in `nav.ts`); no backend, database or sign-in. Why: the user asked for a mock-data demo.
- Role and branch come from `useDemo()` (`src/components/demo-context.tsx`); dashboards take the branch and filter the sample data by it. Why: one switcher drives every screen.
- A menu item without its own route file renders the placeholder route `src/routes/$section.tsx`; give a page its own route file (flat names such as `labs.$labId.tsx`) when it gets built. Why: pages are built role by role.
- Student pages read the signed-in student and what they did this visit (labs solved, hints, instalments paid, ratings) from `useStudent()` in `src/components/student-state.tsx`; it is in memory only. Their content is in `src/data/student.ts`, and rules that decide points, flags, countdown and GST are pure functions in `src/data/rules.ts` with tests. Why: no backend, and the rules must stay testable.
- Staff pages work the same way through `useStaff()` in `src/components/staff-state.tsx` (leads, notes, new students, payments; in memory only), with content in `src/data/staff.ts` and their rules (duplicate leads, round-robin, import checks) in `src/data/rules.ts`. Why: one pattern per role.
- Trainer pages follow it too: `useTrainer()` in `src/components/trainer-state.tsx` (the trainer's own batches, attendance edits, created content, grades, replies, lab bookings; in memory only), content in `src/data/trainer.ts`, rules (Zoom attendance, QR refresh, marks, pinned hands, lab seats) in `src/data/rules.ts`. Why: one pattern per role.
- A menu address belongs to one role's page: when two roles have a same-named item, the later one gets its own slug in `src/data/nav.ts`. Why: a built page must not replace another role's placeholder.
- `/verify/$certId` is public: `__root.tsx` renders it without the sidebar and top bar. Why: outsiders open it from a certificate's QR code.
- Dark-only theme: the navy and green tokens live in `:root` of `src/styles.css`, one green accent. Why: the user's chosen look.
