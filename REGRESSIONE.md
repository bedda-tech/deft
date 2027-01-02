# REGRESSIONE

Manual and automated regression checks to run before a Deft build (see #24654). Every defect found gets a row.

| # | Check | Steps | Expected | Origin |
|---|-------|-------|----------|--------|
| R-01 | Fresh install, default settings: first command gets an answer | 1. Install a fresh build with no prior data. 2. Leave settings at defaults (retry on error = 0). 3. Send the first agent command. | The model is called and the reply is an agent answer, not the stub or "inference failed". Automated: `src/agent/__tests__/agentBridge.defaults.test.ts`. | Defect fixed in #24847 (issue bedda-tech/deft#7, third comment). |
