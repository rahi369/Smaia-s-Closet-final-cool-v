self.addEventListener('push', function (event) {
	if (!event.data) return;
	let payload = {};
	try {
		payload = event.data.json();
	} catch (e) {
		payload = { title: 'SAMIA’S CLOSET', body: event.data.text() };
	}

	const title = payload.title || 'SAMIA’S CLOSET';
	const options = {
		body: payload.body || '',
		image: payload.image || undefined,
		data: {
			url: payload.url || '/',
		},
	};

	event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
	event.notification.close();
	const targetUrl = (event.notification.data && event.notification.data.url) || '/';

	event.waitUntil(
		(async function () {
			try {
				const parsed = new URL(targetUrl, self.location.origin);
				const campaignId = parsed.searchParams.get('sc_push_campaign');
				if (campaignId) {
					await fetch('/wp-json/samias-closet/v1/push/click?campaign_id=' + encodeURIComponent(campaignId), {
						method: 'POST',
					});
				}
			} catch (e) {}
			return clients.openWindow(targetUrl);
		})()
	);
});
