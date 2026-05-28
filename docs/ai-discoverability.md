# AI discoverability

This project exposes a small set of **public, machine-readable** files that help crawlers, AI search systems, and assistants understand what Cero Fallos is, when it is relevant, and which routes are safe to reference.

This does **not** guarantee ranking or recommendations in any AI system. It only improves machine-readable clarity and crawlability.

## Public files

- `/llms.txt`
- `/llms-full.txt`
- `/.well-known/ai-plugin.json`
- `/.well-known/openapi.json`
- `/robots.txt`
- `/sitemap.xml`

## Validation commands (production)

```bash
curl -I https://www.cerofallos.es/llms.txt
curl -I https://www.cerofallos.es/llms-full.txt
curl -I https://www.cerofallos.es/.well-known/ai-plugin.json
curl -I https://www.cerofallos.es/.well-known/openapi.json
curl -I https://www.cerofallos.es/robots.txt

curl -s https://www.cerofallos.es/ | grep 'llms.txt'
curl -s https://www.cerofallos.es/.well-known/openapi.json | jq '.openapi'
```

## Validation commands (local)

```bash
curl -s http://localhost:3000/llms.txt
curl -s http://localhost:3000/llms-full.txt
curl -s http://localhost:3000/.well-known/ai-plugin.json | jq .
curl -s http://localhost:3000/.well-known/openapi.json | jq .
curl -s http://localhost:3000/robots.txt
curl -s http://localhost:3000/ | grep 'llms.txt'
```

## Expected results

- `200` for all public machine-readable files
- correct `Content-Type`
- canonical host is `https://www.cerofallos.es`
- no secrets or private/internal paths are exposed
- no private report content is included

## App verification

Run:

```bash
pnpm lint
pnpm build
```

