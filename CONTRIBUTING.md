# Contributing to Kids AI Test

Thank you for helping. This is a free website that explains AI to children aged 5-17: plain HTML, CSS and JavaScript, 10 languages, no framework.

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## What we welcome

- **Translations.** More natural wording in en, ru, de, es, fr, hi, id, pt, tr or vi, especially from native speakers.
- **Fact corrections.** Always with a link to the primary source.
- **Age fit.** Tell us when a lesson is too hard, too childish or frightening for its age group (5-7, 8-10, 11-13, 14+).
- **Accessibility, typos, broken links and layout bugs.**

## What we don't accept

- Ads, trackers, analytics, accounts, or anything that sends a child's answers anywhere.
- Promotion of AI products, or referral links.
- Personal data of anyone, above all of children.
- Facts without a source, and machine-translated text pasted without review.
- Images, sounds or fonts without a clear free licence. Credits go to [assets/CREDITS.md](assets/CREDITS.md).

## Making a change

1. Fork the repository and create a branch from `main`.
2. Keep each pull request to one topic. If you change text in one language, say whether the other nine need it too.
3. Pages in `lessons/`, `articles/`, `privacy/`, `teachers/` and `workshop/` are generated. Edit the texts in `data/` or `tools/`, then run the matching `tools/gen-*.mjs` script.
4. Build and test (Node.js 24):

   ```bash
   node tools/build.mjs --check
   node --test "tests/**/*.test.mjs"
   ```

5. Look at the page at 390 px and 1280 px width.
6. Open a pull request and fill in the template.

Security problems: follow [SECURITY.md](SECURITY.md), not a public issue. Questions: see [SUPPORT.md](SUPPORT.md).

Contributions are published under the project licence, [GPL-3.0](LICENSE).
