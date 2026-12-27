# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Works offline and can be installed to a phone or desktop, after one visit online.
- "Copy hand as text" on the review page. Players are named by position, never by screen name.
- Type cards such as `Ah` or `10s` on the equity page.

### Changed

- Phone layout: every section shows in the menu, the range chart fits the screen, and cards and buttons are larger to tap.
- On small screens, the chosen hand's play shows under the range chart, and choosing a hand on the review page scrolls to its details.

### Fixed

- Picking a card after switching a player to a range or random hand no longer puts it in that player's hidden slot.
- Dragging a finger across the range builder paints every hand it crosses.
- After an update, returning visitors get the new version straight away instead of a mix of old and new files.

## [1.0.0] - 2026-11-22

### Added

- Preflop range charts for 12 spots (6-max, 100bb) with mixed frequencies, hand explanations and equity against the opener.
- Range builder with drag painting and compact range text export.
- Spot analyzer: exact turn and river equity against a range, pot odds, EV of calling, MDF, range composition and a bet-sizing table.
- Equity calculator for up to six players holding cards, ranges or random hands, with exact enumeration where possible.
- Session review: PokerStars and GGPoker hand-history import, preflop grading against the charts, VPIP/PFR, and one-click analysis of every postflop decision.
- Screenshot scanner that reads cards from an uploaded image of a finished hand.
- Practice drills: preflop trainer, pot-math quiz and equity guessing.
- Eight interactive GTO lessons.
- Test suite, ESLint, Prettier, CI and GitHub Pages deployment.
