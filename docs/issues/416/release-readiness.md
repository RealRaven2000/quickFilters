# quickFilters 6.16.1 emergency release preparation

Status: work in progress. Do not remove the `preNN` suffix until the release is fully ready. The final release scope still needs confirmation.

**ATN blocker:** Experimental add-on uploads currently fail validation with `/experiment_apis: privileged manifest fields are only allowed in privileged extensions.` John Bieling has filed a fix; it still needs to be accepted and deployed. Retry the upload once the fix is deployed.

## Checked

- The manifest and revision counter both read `6.16.1pre8` / `8`; the existing XPI also identifies itself as `6.16.1pre8`.
- The existing pre8 XPI contains the tested #416 and #417 worker and Filters API code. Its `quickFilters.js` and release notes differ from the current working tree, so it is not a package of the current release content.
- User testing covered filter creation, selecting a merge target, folder-tree filter search, and streaming headers for a custom template. A regex with no match produces `??`; this is separate from the message-window fix. A present Reply-To, a different storage type and multi-window behavior were not verified.
- The assistant lifecycle, merge candidate, validation and action-summary tests passed. Release-note HTML tags passed the ATN whitelist check. All locale catalogs parse after accounting for a UTF-8 BOM in the English catalog.
- The website's 6.16.1 change log remains marked WIP and now includes #416 and #417. Do not advance publication dates before publication.

## When the ATN issue is resolved

1. Confirm the release scope and any final changes; retest changed flows. If another test build is needed, increment the existing revision rather than resetting it, and keep the manifest, revision file and XPI name consistent.
2. Verify release notes, locale news and the website against the final contents. Keep the website publication status and date accurate.
3. Only when fully ready, remove the prerelease suffix as the final step before release commits, create and verify the release XPI, then submit it with `release-notes.html` to ATN.
4. Publish the tagged GitHub release with `release-notes.md` on the same day as ATN submission, providing the fallback while review is pending. Update the website when publication status is known.
