# @automatos/theme-sdk (vendored types)

The type declarations of `@automatos/theme-sdk` 1.6.0, the one module an Automatos theme imports from the host.
**Types only.** At runtime the host serves the SDK through its import map, so a theme never bundles it: the
vite-preset keeps `@automatos/theme-sdk` external.

## Where it comes from

Vendored from core (`AutomatosAI/automatos-ai`), `frontend/packages/theme-sdk`, at commit
`1ebaa9f453cb3cec4e918beade491a1e80a7e219` (SDK 1.6.0), core `main` after the merge of pull request #1718 on 2 Dec
2026, whose own commit (`134ac9145e1496c9aa2c73fd38218745c3d4f461`) was the pin until it merged; the files are the
same at both. Since `678411e6f109e8af854db00a75db223f9f882b0d`, the kit's previous pin (SDK
1.5.0, core `main` after the merge of pull request #1424), SDK 1.6.0 adds two names to the `cards` area
(`areas/cards.d.ts`): `ReplyExtras` (`ReplyExtrasProps`, `ReplyExtraKind`), the host's own cards under one of Auto's
replies for what the reply carries (the day's brief, suggestions, "Connect <App>" cards, the calibration card,
follow-up lines and, with `onReply`, reply chips), less the kinds a theme names in `skip`; and
`replyWordsAreInExtras(message, skip?)`, true when one of those cards holds the reply's words, so a theme doesn't draw
them twice. No area is added, and the host contract stays 1.1.0. `CHANGELOG.md` lists what each version added. By
version (PRD-261 D2-b): `package.json`, `CHANGELOG.md`, `index.d.ts`, `areas/*.d.ts` and `internal/*.d.ts` are core's
files unchanged. Only this README is the kit's own.

It stays vendored until core publishes the SDK tarball on its CDN; then the kit depends on that tarball by its
exact-version URL instead, and this folder goes.

## Updating it

Core bumps the package's `version` (and its `sdkVersion`) whenever the SDK's surface changes. To take a new
version, copy the folder again from the core commit that has it, keep this README, and name the commit here and in
the pull request. Never edit the declarations in the kit: core wins.

Themes depend on it as a workspace package (`"@automatos/theme-sdk": "1.6.0"` in `peerDependencies`), and
TypeScript reads `index.d.ts` through the package's `types` and `exports`.
