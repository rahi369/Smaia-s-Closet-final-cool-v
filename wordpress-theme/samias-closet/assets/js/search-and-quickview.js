(function () {
	'use strict';

	const overlay = document.getElementById('sc-search-overlay');
	const searchTrigger = document.querySelector('.sc-search-trigger');
	const searchInput = document.getElementById('sc-live-search-input');
	const resultsBox = document.getElementById('sc-live-search-results');

	function toggleSearch(open) {
		if (!overlay) return;
		overlay.classList.toggle('is-open', open);
		overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
		if (searchTrigger) {
			searchTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
		if (open && searchInput) {
			searchInput.focus();
		}
	}

	if (searchTrigger && overlay) {
		searchTrigger.addEventListener('click', function () {
			toggleSearch(true);
		});
		overlay.querySelectorAll('[data-search-close]').forEach(function (el) {
			el.addEventListener('click', function () {
				toggleSearch(false);
			});
		});
	}

	let debounceTimer = null;
	if (searchInput && resultsBox && window.scThemeData) {
		searchInput.addEventListener('input', function () {
			window.clearTimeout(debounceTimer);
			const term = searchInput.value.trim();
			if (term.length < 2) {
				resultsBox.innerHTML = '';
				return;
			}

			debounceTimer = window.setTimeout(function () {
				const url =
					window.scThemeData.ajaxUrl +
					'?action=sc_product_search&nonce=' +
					encodeURIComponent(window.scThemeData.nonce) +
					'&q=' +
					encodeURIComponent(term);

				fetch(url, { credentials: 'same-origin' })
					.then(function (r) {
						return r.json();
					})
					.then(function (res) {
						resultsBox.innerHTML = '';
						const items = res && res.success && res.data && res.data.items ? res.data.items : [];
						if (!items.length) {
							const p = document.createElement('p');
							p.textContent = window.scThemeData.i18n.noResults;
							resultsBox.appendChild(p);
							return;
						}
						items.forEach(function (item) {
							const link = document.createElement('a');
							link.className = 'sc-search-hit';
							link.href = item.url;

							const img = document.createElement('img');
							img.src = item.image;
							img.alt = item.name;

							const meta = document.createElement('div');
							const title = document.createElement('strong');
							title.textContent = item.name;
							const price = document.createElement('div');
							price.className = 'tabular-nums';
							price.innerHTML = item.price_html;

							meta.appendChild(title);
							meta.appendChild(price);
							link.appendChild(img);
							link.appendChild(meta);
							resultsBox.appendChild(link);
						});
					});
			}, 220);
		});
	}

	// Quick View Modal.
	const qvModal = document.getElementById('sc-quick-view-modal');
	const qvContent = document.getElementById('sc-quick-view-content');

	function closeQuickView() {
		if (!qvModal) return;
		qvModal.classList.remove('is-open');
		qvModal.setAttribute('aria-hidden', 'true');
	}

	if (qvModal) {
		qvModal.querySelectorAll('[data-quickview-close]').forEach(function (el) {
			el.addEventListener('click', closeQuickView);
		});
	}

	document.addEventListener('click', function (event) {
		const btn = event.target.closest('.sc-quick-view-btn');
		if (!btn || !qvModal || !qvContent || !window.scThemeData) return;

		const productId = btn.getAttribute('data-product-id');
		if (!productId) return;

		qvContent.innerHTML = '<p>' + window.scThemeData.i18n.searching + '</p>';
		qvModal.classList.add('is-open');
		qvModal.setAttribute('aria-hidden', 'false');

		const url =
			window.scThemeData.ajaxUrl +
			'?action=sc_quick_view&nonce=' +
			encodeURIComponent(window.scThemeData.nonce) +
			'&product_id=' +
			encodeURIComponent(productId);

		fetch(url, { credentials: 'same-origin' })
			.then(function (r) {
				return r.json();
			})
			.then(function (res) {
				if (res && res.success && res.data && res.data.html) {
					qvContent.innerHTML = res.data.html;
				}
			});
	});

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			toggleSearch(false);
			closeQuickView();
		}
	});
})();
