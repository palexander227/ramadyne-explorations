# Publishing a lab

1. Use the approved React source and review every included file. Remove private data, credentials and any assets without clearance. Keep third-party notices. Publishing a download does not select a license for original assets.
2. Run tests and build once. Use the exact verified build for the Ramadyne page and for the offline ZIP. Record the build and archive SHA-256 values.
3. Add the lab to the existing Ramadyne hub without rewriting other entries. Back up the hub and verify existing routes.
4. Commit the public source under labs/<slug>. Tag the matching commit <slug>-v<version>. Attach a ZIP and digest file to that GitHub release. Link the run page and Release from this README.
5. Verify logged-out access to the live page and download, and recheck the digests. Keep each published release intact.
