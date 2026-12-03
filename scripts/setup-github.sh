#!/usr/bin/env bash
# One-time GitHub setup for the manual's repository. Safe to run again.
#
# openshopmanual/cardata itself is managed as code (Pulumi, in openshopmanual/.github, infra/),
# so change its settings there. This script is for forks and copies set up by hand.
#
#   scripts/setup-github.sh openshopmanual/cardata
#
# Needs the GitHub CLI logged in as an owner of the organization. GitHub doesn't let scripts
# create organizations: make it first at https://github.com/account/organizations/new (Free).
# Changing the org's Actions settings needs the admin:org scope:
#   gh auth refresh -h github.com -s admin:org
#
# Sets up:
#   - labels the issue forms and the issue importer use
#   - GitHub Pages, deployed by .github/workflows/deploy-pages.yml
#   - Actions may open pull requests (the hourly issue importer needs this)
#   - private vulnerability reporting (SECURITY.md points to it)
#   - a ruleset on main: changes arrive by pull request with CI ("check") passing and one
#     approval; org and repo admins can bypass it
set -euo pipefail

REPO="${1:?usage: scripts/setup-github.sh owner/repo}"
ORG="${REPO%%/*}"
NAME="${REPO#*/}"

gh repo view "$REPO" --json name >/dev/null

echo "Labels"
label() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force >/dev/null && echo "  $1"; }
label content 0e8a16 "Manual content from an issue form"
label spec 1d76db "Add or confirm a spec"
label photo 5319e7 "Photos for a procedure step"
label procedure 0052cc "A new procedure"
label trouble-code b60205 "An OBD-II trouble code"
label vehicle c2e0c6 "A vehicle that isn't covered yet"
label diagram 006b75 "A contributed diagram"
label correction d93f0b "Something on the site is wrong"
label bug d73a4a "The site, the MCP server or a script is broken"
label dead-link fbca04 "A dead link or a photo that doesn't load or shouldn't be there"
label needs-info e4e669 "The importer needs the contributor to fix something in the issue"
label needs-maintainer d4c5f9 "A person has to make this change"
label import-pr 0e8a16 "The importer opened a pull request for this"
label no-import ededed "The importer skips this issue"

echo "Repository settings"
gh repo edit "$REPO" --enable-issues --delete-branch-on-merge --homepage "https://$ORG.github.io/$NAME/" >/dev/null

echo "GitHub Pages (deployed by GitHub Actions)"
if gh api "repos/$REPO/pages" >/dev/null 2>&1; then
  gh api -X PUT "repos/$REPO/pages" -f build_type=workflow >/dev/null
else
  gh api -X POST "repos/$REPO/pages" -f build_type=workflow >/dev/null
fi

echo "Actions: workflows may open pull requests"
if ! gh api -X PUT "orgs/$ORG/actions/permissions/workflow" -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true >/dev/null 2>&1; then
  echo "  ! Couldn't change the organization's setting. Either run: gh auth refresh -h github.com -s admin:org"
  echo "    and run this script again, or tick \"Allow GitHub Actions to create and approve pull requests\" at"
  echo "    https://github.com/organizations/$ORG/settings/actions"
fi
gh api -X PUT "repos/$REPO/actions/permissions/workflow" -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true >/dev/null ||
  echo "  ! Repository setting not changed: allow it at the organization level first (see above)."

echo "Private vulnerability reporting"
gh api -X PUT "repos/$REPO/private-vulnerability-reporting" >/dev/null

echo "Ruleset for main"
RULESET=$(cat <<'JSON'
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "bypass_actors": [
    { "actor_id": 1, "actor_type": "OrganizationAdmin", "bypass_mode": "always" },
    { "actor_id": 5, "actor_type": "RepositoryRole", "bypass_mode": "always" }
  ],
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 1,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": false,
        "required_status_checks": [{ "context": "check" }] } }
  ]
}
JSON
)
ID=$(gh api "repos/$REPO/rulesets" --jq '.[] | select(.name == "main") | .id' || true)
if [ -n "$ID" ]; then
  gh api -X PUT "repos/$REPO/rulesets/$ID" --input - <<<"$RULESET" >/dev/null
else
  gh api -X POST "repos/$REPO/rulesets" --input - <<<"$RULESET" >/dev/null
fi

echo
echo "Done. Site: https://$ORG.github.io/$NAME/ (live after the first deploy-pages run)."
