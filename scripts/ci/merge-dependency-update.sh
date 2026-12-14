#!/usr/bin/env bash
set -euo pipefail

: "${GITHUB_REPOSITORY:?}" "${GITHUB_REF_NAME:?}" "${GITHUB_SHA:?}"
: "${PR_NUMBER:?}" "${PR_HEAD_SHA:?}"

workflows=(ci.yml frontend-qa.yml docker.yml codeql.yml)
branch=automated-dependency-updates

for ((attempt = 1; attempt <= 48; attempt++)); do
  pr=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER")
  if ! jq -e --arg head "$PR_HEAD_SHA" --arg base "$GITHUB_SHA" \
    --arg repo "$GITHUB_REPOSITORY" --arg branch "$branch" --arg base_ref "$GITHUB_REF_NAME" '
      .state == "open" and (.draft | not) and
      .head.sha == $head and .head.repo.full_name == $repo and .head.ref == $branch and
      .base.sha == $base and .base.ref == $base_ref and .mergeable != false
    ' <<< "$pr" >/dev/null; then
    echo "::error::The pull request changed, closed, or has a conflict. Run validation again."
    exit 1
  fi

  ready=true
  for workflow in "${workflows[@]}"; do
    conclusion=$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/$workflow/runs?event=pull_request&branch=$branch&head_sha=$PR_HEAD_SHA&per_page=1" \
      --jq '.workflow_runs[0] | if .status == "completed" then .conclusion else "pending" end')
    case "$conclusion" in
      success) ;;
      pending) ready=false ;;
      *) echo "::error::$workflow finished with $conclusion"; exit 1 ;;
    esac
  done

  vercel=$(gh api "repos/$GITHUB_REPOSITORY/commits/$PR_HEAD_SHA/status" \
    --jq '[.statuses[] | select(.context == "Vercel")][0].state // "pending"')
  case "$vercel" in
    success) ;;
    pending) ready=false ;;
    *) echo "::error::Vercel finished with $vercel"; exit 1 ;;
  esac

  checks=$(gh pr view "$PR_NUMBER" --repo "$GITHUB_REPOSITORY" --json statusCheckRollup,reviewDecision)
  if jq -e '
    .reviewDecision == "CHANGES_REQUESTED" or
    any(.statusCheckRollup[]; .state == "FAILURE" or .state == "ERROR" or
      ((.conclusion // "") as $result | $result != "" and
        (["SUCCESS", "NEUTRAL", "SKIPPED"] | index($result) | not)))
  ' <<< "$checks" >/dev/null; then
    echo "::error::A pull request check failed or a review requested changes."
    exit 1
  fi

  if [[ "$ready" == true ]] && jq -e '
    .reviewDecision != "REVIEW_REQUIRED" and
    (.statusCheckRollup | length > 0) and
    all(.statusCheckRollup[]; if has("status") then .status == "COMPLETED" else .state == "SUCCESS" end)
  ' <<< "$checks" >/dev/null; then
    if [[ $(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/$GITHUB_REF_NAME" --jq '.object.sha') != "$GITHUB_SHA" ]]; then
      echo "::error::The base advanced. Run validation again."
      exit 1
    fi
    gh pr merge "$PR_NUMBER" --repo "$GITHUB_REPOSITORY" --squash --match-head-commit "$PR_HEAD_SHA"
    exit 0
  fi

  sleep 30
done

echo "::error::Timed out waiting for the pull request checks. The PR is still open."
exit 1
