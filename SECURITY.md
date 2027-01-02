# Reporting a security issue

Please use [GitHub private vulnerability reporting](https://github.com/EricJoyBoy/aws-genai-study-coach/security/advisories/new) for suspected vulnerabilities. Include the commit or release, operating system, minimal steps using synthetic data, expected behavior and observed impact. Please leave vulnerabilities out of public issues and pull requests until a fix is available.

Never submit a vault, study database, personal backup, AWS access keys, session tokens or unredacted logs. If a credential was exposed, revoke it at its provider before reporting.

## Supported versions

Security fixes target the latest public release and the current `main` branch. Older versions do not have a separate maintenance branch. Update after exporting a local backup. Maintainers should reproduce reports in an isolated profile, coordinate disclosure with the reporter and document fixes and affected versions in the changelog.

## Trust boundaries

- Study Coach is a single-user application. It has no login or tenant isolation. Keep the API on loopback. Do not expose it through a public proxy, a shared host or a port forward.
- The SQLite index contains copies of indexed notes. Keep the database, backups, logs, vault and local configuration outside version control. Review backups before restoring. An import replaces existing progress.
- Notes and generated answers are untrusted content. Rendering and search must never execute commands or grant the model tools. Review the actual text before authorizing any model request.
- Bedrock is optional and disabled on startup. A confirmation sends the current question, numbered excerpts and system instructions. Quoted text is checked against those excerpts. Verify meaning and accuracy yourself. Spending estimates are local and cannot enforce an AWS billing limit.
- Test with synthetic notes and stubbed model clients. CI must never require a personal vault, cloud credentials or paid inference.

See [architecture and data flows](ARCHITECTURE.md) and [Bedrock access](docs/development/bedrock.md).
