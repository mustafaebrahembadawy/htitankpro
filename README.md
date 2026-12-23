# HTI TANK — Complete project package (Batch 1 baseline + batches 2–5)

## Included
- Batch 2: Forward uses a deterministic destination message ID derived from sender, source conversation, and source message, so a repeated send cannot create a second copy. The forwarded document contains no original sender identity. The Firestore rules only permit creation of forwarded messages, not editing them.
- Batch 3: Chat attachments now upload through Firebase Storage with resumable upload progress, retry on failure, preview before upload, image/file/audio support, and the legacy Firestore data-URL reader retained for old messages. `storage.rules` restricts access to approved conversation participants and sender-owned upload paths.
- Batch 4: Login, Home/feed, and Admin Dashboard visual refinement via CSS overrides. Existing navy/blue Glassmorphism identity and motion system are retained.
- Batch 5: Admin creation audit. There is no modular `Create` permission category in the admin console. The only separate admin-creation operation is adding an admin, already exposed only to the super-admin (`moderators` document). Therefore no meaningless Create permission was added.

## Deployment order
1. Back up the current project and commit to Git.
2. Replace the matching files from this folder in the project root.
3. In Firebase Console > Storage, create/enable the default bucket. Select the bucket region carefully; changing it later is not straightforward.
4. Publish `storage.rules` in Firebase Storage > Rules.
5. Publish `firestore.rules` in Firestore Database > Rules.
6. Deploy the website to Vercel.

## Firebase Storage billing / costs
**Important: Firebase Cloud Storage now requires the project to be on the Blaze pay-as-you-go plan to create a default bucket and to keep using Storage.** This requires linking a Google Cloud Billing account and payment method. No-cost usage is still available on Blaze, but usage beyond the applicable allowance is billed. For new `*.firebasestorage.app` buckets, Firebase currently lists no-cost allowances of 5 GB-month stored, 100 GB/month downloaded, 5,000 uploads/month, and 50,000 download operations/month; after those limits, Google Cloud Storage pricing applies and varies by region. This project config already names a `*.firebasestorage.app` bucket, but that does not prove the bucket has been provisioned or that billing is enabled. The app does not change billing or enable Storage automatically. Check the live pricing calculator before enabling billing:
https://firebase.google.com/pricing
https://firebase.google.com/docs/storage/web/start
https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024

For cost control, this implementation limits each chat attachment to 10 MiB and permits only a narrow set of MIME types. Storage downloads incur network egress charges according to the selected plan/region. Set budget alerts in Google Cloud Billing before production use.

## Compatibility and limitations
- Existing legacy messages with inline `data` URLs remain readable. New attachments use `att.storagePath` and do not store base64 blobs in Firestore.
- Storage downloads are obtained via Firebase `getDownloadURL` after reading the conversation message. Firebase download URLs are bearer URLs: do not post them publicly. The Storage rules protect authenticated SDK reads, but a previously issued tokenized download URL can be shared by its holder.
- Forwarding uses a deterministic destination message ID to prevent duplicate sends. Text, legacy inline attachments, and Storage-backed attachments are copied to the destination conversation under the current sender's ownership path. No original sender identity is copied.
- Pin/Mute preferences remain in `chatPrefs/{uid}` and are personal per account. Mute suppresses in-app new-message toasts; browser push notifications are not configured in this project.

## Tests performed
- JavaScript syntax checks: performed after generation (see delivery note).
- CSS static review: performed; no browser visual test.
- Firestore and Storage rules: manually reviewed, but not compiled by Firebase Rules compiler or tested in Emulator Suite in this environment.
- Firebase upload/download, two-account isolation, microphone permissions, forwarded Storage attachment copy, and Vercel deployment: not tested against the live project.

## Required manual verification
1. Sign in as two approved users, open the same conversation, and confirm each can pin/mute only their own view.
2. Forward the same message twice to the same destination; the second attempt should fail instead of duplicating.
3. Upload an image, PDF, and voice note; verify progress, preview, retry, playback, and access denial from a non-participant account.
4. Confirm old messages still render.
5. Run Firebase Emulator tests before production deployment.
