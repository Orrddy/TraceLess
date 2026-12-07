---
title: Why does a scan show “could not verify” or blocked sources?
category: Beta and support
slug: troubleshooting-unverified
---

# Why does a scan show “could not verify” or blocked sources?

A source may return **could not verify** when it:

- blocks the request
- times out
- returns an unusual HTML page
- requires a login
- changes its response format

TraceLess does not convert a blocked check into “no match”. That would be misleading.

What to do:

1. Read the source note in the result.
2. Re-run later if the source may recover.
3. Use the profile URL if one is shown.
4. Treat unverified as unknown, not safe.

If a whole scan fails, check the service status and try again. Repeated failures may be a source-side block rather than a TraceLess account issue.
