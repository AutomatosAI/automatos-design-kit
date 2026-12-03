# @automatos/theme-sdk (vendored types)

The type declarations of `@automatos/theme-sdk` 1.8.0, the one module an Automatos theme imports from the host.
**Types only.** At runtime the host serves the SDK through its import map, so a theme never bundles it: the
vite-preset keeps `@automatos/theme-sdk` external.

## Where it comes from

Vendored from core (`AutomatosAI/automatos-ai`), `frontend/packages/theme-sdk`, at commit
`45129f3e50a68db22de4612e6e4602ee89f94c69` (SDK 1.8.0), core `main` on 3 Dec 2026, after the merge of pull request
#1755. Since `1ebaa9f453cb3cec4e918beade491a1e80a7e219`, the kit's previous pin (SDK 1.6.0, core `main` after the merge
of pull request #1718), the SDK took two steps. SDK 1.7.0 (rooms, PRD-289) adds optional fields to the `chat` area
(`areas/chat.d.ts`): a message's `author` (`HostChatAuthor`), a conversation's `kind` (`HostConversationKind`) and
`members` (`HostChatMember`), which the host sets on none of a person's own chats. SDK 1.8.0 (sub-entries in the menu,
PRD-291) adds to the `navigation` area (`areas/navigation.d.ts`) a core nav item's optional `children`
(`CoreNavChild`: `id`, `label`, `href`) and one name, `resolveActiveNavChildId(pathname)`, the active sub-entry within
the item `resolveActiveNavId` names; and removes one optional field, `RosterAgent.priority_level`
(`areas/pages-agents.d.ts`), so a theme that reads it no longer compiles against 1.8.0. A frame built for 1.8.0 draws
each item's children: under a theme whose `engines.sdk` starts at 1.8.0 or later the host's agents and Knowledge Base
pages leave out their own tab rows. No area is added, and the host contract stays 1.1.0. `CHANGELOG.md` lists what
each version added. By version (PRD-261 D2-b): `package.json`, `CHANGELOG.md`, `index.d.ts`, `areas/*.d.ts` and
`internal/*.d.ts` are core's files unchanged. Only this README is the kit's own.

It stays vendored until core publishes the SDK tarball on its CDN; then the kit depends on that tarball by its
exact-version URL instead, and this folder goes.

## Updating it

Core bumps the package's `version` (and its `sdkVersion`) whenever the SDK's surface changes. To take a new
version, copy the folder again from the core commit that has it, keep this README, and name the commit here and in
the pull request. Never edit the declarations in the kit: core wins.

Themes depend on it as a workspace package (`"@automatos/theme-sdk": "1.8.0"` in `peerDependencies`), and
TypeScript reads `index.d.ts` through the package's `types` and `exports`.
