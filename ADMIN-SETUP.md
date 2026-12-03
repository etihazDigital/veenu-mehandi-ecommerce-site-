# Admin panel setup (one time, about 10 minutes)

The admin lives at `https://veenumehandiproducts.com/admin.html`. Changes made there are saved into the website files on GitHub (`data/catalog.json` and `assets/img/products/`) and appear on the site about 1 minute after "Save & publish". It costs nothing.

## 1. Create a GitHub token
1. GitHub > Settings > Developer settings > Personal access tokens > **Fine-grained tokens** > Generate new token.
2. Repository access: **Only select repositories** > `veenu-mehandi-ecommerce-site-`.
3. Permissions > Repository permissions > **Contents: Read and write**. Nothing else.
4. Set a long expiry (note the date to renew), generate, copy the token.

## 2. Add Script properties in Apps Script
Open the order Apps Script project > Project Settings (gear) > Script properties > add:

| Property | Value |
|---|---|
| `ADMIN_PASSWORD` | a long password for the client |
| `GH_TOKEN` | the token from step 1 |
| `GH_REPO` | `etihazDigital/veenu-mehandi-ecommerce-site-` |
| `GH_BRANCH` | `main` (optional) |

## 3. Update the code and redeploy
1. Replace the project code with `backend-free/Code.gs` from this repo.
2. Run any function once and approve the new permission (it needs to contact GitHub).
3. Deploy > Manage deployments > edit the existing web app > Version: **New version** > Deploy. The URL stays the same.

## 4. Log in
Open `/admin.html`, enter the password. Done.

## Notes
- Moving to the client's own GitHub account later: transfer the repo, make a new token, update `GH_REPO` and `GH_TOKEN`.
- If the token expires, publishing shows an error; just make a new token and update `GH_TOKEN`.
- Hide a product instead of deleting it if unsure.
