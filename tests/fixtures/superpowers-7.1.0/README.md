# Superpowers 7.1.0 fixtures

Unmodified upstream files from Jesse Vincent's
[Superpowers](https://github.com/obra/superpowers), licensed under MIT; see the
adjacent LICENSE. Release tag `v7.1.0` resolves to immutable upstream revision
`522986dabe61efd8bee711a6ffe30df679cf6195`. Use that revision, not a transient
cache directory, to recover upstream provenance.

| Fixture | Upstream path | Original SHA-256 |
| --- | --- | --- |
| brainstorming.md | skills/brainstorming/SKILL.md | 76fc1645fc9f1d0945e523808d7cbcc4df5edc03dfa6b634f52bc20d7f7733d3 |
| writing-plans.md | skills/writing-plans/SKILL.md | 8b9dc99f47da6f61983203fe4dc0f47d4ca7bdb75bfe81964b2ccbf3b32e3b3b |

Canonical body hashes are the `supportedHashes` baseline pins in
[`superpowers.ts`](../../../plugins/superpowers-adversarial-audit/src/superpowers.ts). They remove only leading YAML
frontmatter and normalize CRLF to LF, preserving remaining whitespace.
`tests/expected/` contains independently edited
full bodies derived from these fixtures, under the same upstream license. These
files are test data, excluded from the package; runtime never reads them.
