# AI prompt registry
- `logistics-assistant@1.0.0`: concise operations assistant; uses aggregate shipment status only; treats user input as untrusted; cannot claim a proposed action was executed.
- Model selection is environment-configurable. Deterministic local fallback is used without a provider key.
- Changes to prompts should be reviewed through a pull request with security, behavior and cost regression examples.
