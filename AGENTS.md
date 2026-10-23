<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Course content lives in `src/data/courses.ts` (Course → Subject → Chapter → Lesson with optional videoUrl/pdfUrl); pages render from it so lessons need no new routes.
- Student dashboard navigation lives in DashboardShell, separate from the public Page layout, so the course workspace can use a sidebar without changing public pages.
- Sign-in, orders, progress and admin edits are device-local (`src/lib/store.ts`); access comes only from approved orders (`ownedCourses`) so payments never auto-unlock. Real verification needs a backend.
- Images and audio are bundled as real files in `src/assets` (imported directly, not via `.asset.json` pointers) so they work on any host, including self-hosted builds like Vercel. The CDN `.asset.json` pointers stay in the folder but are unused.
