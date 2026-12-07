---
title: Why can a deep scan take up to two hours?
category: Scans and sources
slug: why-scans-take-time
---

# Why can a deep scan take up to two hours?

A deep scan is not a single lookup. It checks many public sources independently. Some respond quickly; others rate-limit, require browser-like requests, or fail intermittently.

The server allows up to **two hours** for the complete sweep. This is a ceiling, not a promise that every scan takes two hours.

- You can close the page and return later.
- The countdown is stored server-side.
- Results appear when the scan completes.
- Sources that cannot be verified are shown as **could not verify**, not as “not found.”

If the scanner hits its budget, the scan fails cleanly and explains why.
