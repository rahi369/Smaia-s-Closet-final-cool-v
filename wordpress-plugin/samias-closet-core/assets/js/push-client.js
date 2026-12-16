(function () {
	'use strict';

	const btn = document.getElementById('sc-enable-push-btn');
	const statusEl = document.getElementById('sc-push-status-msg');
	if (!btn || !window.scPushConfig) return;

	function urlBase64ToUint8Array(base64String) {
		const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
		const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
		const rawData = window.atob(base64);
		const outputArray = new Uint8Array(rawData.length);
		for (let i = 0; i < rawData.length; ++i) {
			outputArray[i] = rawData.charCodeAt(i);
		}
		return outputArray;
	}

	btn.addEventListener('click', async function () {
		if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
			if (statusEl) statusEl.textContent = 'Browser does not support Web Push notifications.';
			return;
		}
		if (!window.scPushConfig.isConfigured || !window.scPushConfig.vapidPublic) {
			if (statusEl) statusEl.textContent = 'Push provider keys require configuration by the store administrator.';
			return;
		}

		try {
			const permission = await Notification.requestPermission();
			if (permission !== 'granted') {
				if (statusEl) statusEl.textContent = 'Notification permission was not granted.';
				return;
			}

			const reg = await navigator.serviceWorker.register(window.scPushConfig.swUrl, { scope: '/' });
			const sub = await reg.pushManager.subscribe({
				userVisibleOnly: true,
				applicationServerKey: urlBase64ToUint8Array(window.scPushConfig.vapidPublic),
			});

			const raw = sub.toJSON();
			const prefTx = document.getElementById('sc-pref-transactional');
			const prefPromo = document.getElementById('sc-pref-promotional');

			const res = await fetch(window.scPushConfig.restUrl + 'push/subscribe', {
				method: 'POST',
				credentials: 'same-origin',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce': window.scPushConfig.nonce,
				},
				body: JSON.stringify({
					endpoint: raw.endpoint,
					p256dh: raw.keys ? raw.keys.p256dh : '',
					auth: raw.keys ? raw.keys.auth : '',
					device_label: navigator.platform || 'Web Browser',
					pref_transactional: prefTx ? prefTx.checked : true,
					pref_promotional: prefPromo ? prefPromo.checked : true,
				}),
			});

			if (!res.ok) {
				throw new Error('Subscription endpoint rejected');
			}
			if (statusEl) statusEl.textContent = 'Notifications enabled for this device.';
		} catch (err) {
			if (statusEl) statusEl.textContent = 'Unable to activate push subscription: ' + err.message;
		}
	});
})();
