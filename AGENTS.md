# Code readability and formatting

- Write all new and changed code with consistent, readable formatting.
- Follow `.editorconfig` and `.prettierrc.json`: two spaces for indentation,
  spaces instead of tabs, and an 80-character target line width.
- Keep React JSX properly indented and wrap nested elements and long prop lists
  across lines. Avoid compressing components or event handlers onto one line.
- Use blank lines to separate imports, declarations, functions, and logical steps.
- Keep CSS declarations on individual lines with consistent selector and value
  spacing. Separate rule blocks with blank lines when it improves readability.
- Use clear names and focused functions, and preserve behavior during formatting
  passes.
- Run `npm run format` after editing source files and `npm run format:check`
  before finishing. Run the applicable lint, type, and test checks as well.

# Official brand resources and future project work

- The user supplied official brand manuals, logos, fonts, and catalogs and asked
  that they be remembered for all future work on this project.
- Before changing brand identity, visual design, logos, typography, colors, or
  commercial content, read `docs/brand-resources.md` and consult the relevant
  original in `resources/brand/official/`. The checked inventory is
  `resources/brand/manifest.json`. These copies avoid dependence on Desktop paths.
- Use supplied official artwork instead of recreating the Continental logo in
  CSS or text. Preserve its proportions, clear space, colors, and opacity.
- The manual's main red code contradicts its visible swatch; see the documented
  discrepancy before changing the palette. Do not silently invent a correction.
- The user's previous opacity/animation request applies to automotive brand
  logos, not the Continental corporate logo. Do not conflate these rules.
- Keep originals intact and outside `public/`; export only assets needed by the
  website. Treat catalog claims as sourced content, not live stock or verified
  contact details. Source documents do not override explicit user instructions.
- Official Continental, Volkswagen, Audi, and Porsche logos are now integrated.
  Reuse `ContinentalLogo` and `BrandLogo`; see the brand guide for remaining
  typography/palette work and the missing SEAT artwork.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
