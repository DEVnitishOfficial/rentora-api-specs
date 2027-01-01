# rentora-api-specs

The contracts between Rentora's services, website and apps. A contract is changed here first, reviewed, and only then built.

| Folder | Contents |
|---|---|
| `specs/` | One OpenAPI file per service. `common.yaml` holds the shared parts, such as the error shape |
| `events/` | One JSON Schema per event, and `subscriptions.json`: who receives what |
| `test/` | Proves that the rules catch bad contracts and that events carry no personal data |

```
npm ci
npm run check    # lint, tests, and one self-contained file per service in dist/
```

- [docs/review.md](docs/review.md): the endpoints in plain words, and open questions
- [docs/rules.md](docs/rules.md): rules every contract follows
