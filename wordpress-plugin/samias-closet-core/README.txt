=== SAMIA'S CLOSET Core — Companion Platform Plugin ===
Author: Md. Humaun Husen Rahi
Requires at least: 6.4
Requires PHP: 8.0
WC requires at least: 8.0
WC tested up to: 9.4
License: GPL-2.0-or-later

== Installation ==
1. Install and activate WooCommerce 8.0+ first.
2. Upload and activate the `samias-closet` WordPress theme (`samias-closet.zip`).
3. Upload `samias-closet-core.zip` via WordPress Admin → Plugins → Add New → Upload Plugin, then click Activate.
4. Visit Settings → Permalinks and click Save Changes once so the 13 My Account endpoints flush cleanly.
5. Open WordPress Admin → SAMIA'S CLOSET → Website Settings to configure VAPID Public/Private keys or your Firebase Cloud Messaging (FCM) Server Key for live Web Push Notifications.

== Required External Provider Configuration ==
* Web Push Notifications: Requires HTTPS (SSL) plus either VAPID keys (defined via `SAMIAS_CLOSET_VAPID_PUBLIC` / `SAMIAS_CLOSET_VAPID_PRIVATE` in `wp-config.php` or Admin Settings) or an FCM Server Key (`SAMIAS_CLOSET_FCM_KEY`). Direct Mozilla/Apple VAPID payload encryption requires attaching a PHP WebPush sender via `samias_closet_dispatch_vapid_push`.
* Email Campaigns / SMTP: Uses `wp_mail()` — configure an authenticated SMTP provider (e.g., WP Mail SMTP + Amazon SES / Postmark / Mailgun) in production.
* Wishlist: Pair with YITH WooCommerce Wishlist or TI WooCommerce Wishlist.
