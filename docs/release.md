# Signal · Release procedure

The intended target is the personal repository `Agosdev/signal`, branch `main`. The expected address is [the Signal project site](https://agosdev.github.io/signal/). This is a target address, not a deployment record.

## Verification

Use Node 22 from .nvmrc, Python 3 and an available loopback port 4381. Run the [README checks](../README.md) after npm ci. The workflow installs Chromium with the Playwright version in the lockfile. The browser suite starts a local static server under /signal/ and checks the same out directory that can be uploaded. CI captures go to test results so they never replace the reviewed portfolio images.

The [workflow](../.github/workflows/pages.yml) checks pull requests targeting main, pushes to main and manual runs. Only successful main runs for Agosdev/signal can upload a Pages artifact and deploy it. The verification job has read-only repository access. The separate deployment job has Pages write and OIDC token permissions. No personal token belongs in this repository.

## Publication checklist

1. Confirm the owner and authorization before creating a public repository or pushing. Stop if an unexpected repository, branch or existing history is found.
2. Set the Pages source to GitHub Actions in the personal repository. The workflow assumes this setting is enabled before deployment.
3. Match the published run to the intended commit. Check both jobs and the environment URL. If Pages was enabled after the first run, retry the verified run on main.
4. Open the project URL in an isolated browser profile. Inspect the CSS, JavaScript, chart chunks and icon requests. Check for HTTP failures, console errors and hydration issues.
5. Open and reload [filtered research](https://agosdev.github.io/signal/#research?topic=Identity+verification&tone=Negative) and [market intelligence](https://agosdev.github.io/signal/#market). Verify Back and the 42 current-period complaints.
6. Follow the [full walkthrough](../README.md#walkthrough), including editing and reloading a saved record. Record the exact SHA, run link and live result separately from the local [portfolio audit](report.md).

To restore a prior version, review a revert on a branch and let the full verification pipeline run again. Never rewrite published history.
