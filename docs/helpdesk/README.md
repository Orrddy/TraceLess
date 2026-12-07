# TraceLess Help Center — import bundle

This folder contains the support knowledge base for TraceLess, written for both
human readers and Crisp AI retrieval.

## Contents

| File | Purpose |
|---|---|
| `crisp-helpdesk.json` | Structured source: categories, titles, summaries, Markdown bodies and tree paths |
| `all-articles.md` | One paste-ready document containing every article |
| `articles/*.md` | One Markdown file per article, with front matter |
| `crisp-helpdesk.csv` | Spreadsheet review copy |
| `crisp-ai-instructions.md` | Full reference rules (too long for Crisp's 1,000-character field) |
| `crisp-ai-instructions-1000.md` | Paste this exact 847-character version into Crisp AI |
| `import-crisp-mcp.py` | Creates the article tree through the Crisp MCP server |
| `README.md` | This file |

The content uses the documented product limits:

- 10 quick-scan social sources
- email checks on only Facebook, Instagram, X and Pinterest
- deep scan: 5 usernames, 1 email, 1 phone, worst case 3,890 probes, 2-hour window
- public sources only; no private accounts, breach dumps or dark web
- free beta; no billing yet

It deliberately does **not** claim 4.8 billion probes, automatic removal, private
account access or credential/breach monitoring.

## Before importing

Crisp must have a Knowledge Base configured. In the Crisp dashboard:

1. Open the correct website.
2. Create **Helpdesk / Knowledge Base** if it does not exist.
3. Set English (`en`) as the locale.
4. Enable the Crisp AI / chatbot feature and connect the Helpdesk as its source.
5. Paste the contents of `crisp-ai-instructions.md` into the AI instructions.

The current MCP workspace reports `helpdesk_not_configured` until step 2 is done.

## Import through MCP

Do not commit the MCP URL or token to Git. Set it only in the shell:

```powershell
$env:CRISP_MCP_URL = 'https://api.crisp.chat/mcp/?token=...'
python docs/helpdesk/import-crisp-mcp.py --dry-run
python docs/helpdesk/import-crisp-mcp.py --apply
```

The script:

- reads `crisp-helpdesk.json`
- creates `category/article.md` tree paths
- sets each article title and Markdown content
- prints a per-article success/error summary
- is safe to rerun; existing paths fall through to an update

If the tool reports `helpdesk_not_configured`, create the Helpdesk first.

## Manual import

If you prefer the Crisp editor:

1. Create these six categories:
   - Start here
   - Scans and sources
   - Results and evidence
   - Removal and monitoring
   - Privacy and account
   - Beta and support
2. Open each file under `articles/` and copy its body into the matching category.
3. Or use `all-articles.md` as the copy source and split at the category markers.

After importing, **publish the imported articles** from the Crisp Helpdesk editor.
The MCP tools create/update draft pages but do not expose a publish action. The
public Help Center only shows published articles.

Then review the public Help Center for broken formatting, category order and
duplicate articles. Crisp AI should be trained/refreshed on the Helpdesk after
the final review and after the pages are published.

## Suggested Crisp AI greeting

> Ask me anything about TraceLess — scans, sources, privacy, reports or the beta.
> I can hand you to a human if I do not know the answer.

## Maintenance

- Update the JSON, article files and AI instructions together.
- Keep the 3,890 figure tied to the documented worst-case budget.
- Re-check source coverage before adding claims about new sites or countries.
- Do not add breach, dark-web, private-account or automated-removal claims
  without a shipped feature and verified evidence.
