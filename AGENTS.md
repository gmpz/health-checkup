<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project-wide UI standards

These rules apply to all pages, layouts, and components throughout this project, including new UI and changes to existing UI.

- Use Tailwind CSS for styling, layout, responsive behavior, and interaction states. Follow the installed Tailwind version and the existing setup in `src/app/globals.css`.
- Use shadcn/ui as the standard UI component library. Reuse components from `@/components/ui` before creating new ones. If a suitable component is missing, add it using the project's `components.json` configuration.
- Build project-specific components by composing shadcn/ui components and Tailwind utilities. Do not introduce another UI library or styling framework unless the user explicitly requests it.
- Use the existing theme tokens (such as `bg-background`, `text-foreground`, and `border-border`) for consistent colors and theme support. Define shared theme values in `src/app/globals.css` instead of repeating hard-coded values.
- Use the existing `cn` helper from `@/lib/utils` when merging conditional class names, and use component variants for reusable visual variations.
- Avoid CSS Modules, CSS-in-JS, and inline styles for styling that Tailwind can express. Keep custom CSS limited to shared theme definitions, global base styles, and cases Tailwind cannot reasonably express; use inline styles only when required for runtime values or a component API.
- Preserve accessibility, keyboard interactions, focus states, and responsive behavior when composing or customizing components.
