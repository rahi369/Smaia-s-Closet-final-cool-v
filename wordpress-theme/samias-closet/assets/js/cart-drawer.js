(function ($) {
	'use strict';

	const drawer = document.getElementById('sc-cart-drawer');
	const triggers = document.querySelectorAll('.sc-bag-trigger');

	function openCartDrawer() {
		if (!drawer) return;
		drawer.classList.add('is-open');
		drawer.setAttribute('aria-hidden', 'false');
		triggers.forEach(function (t) {
			t.setAttribute('aria-expanded', 'true');
		});
		document.body.style.overflow = 'hidden';
	}

	function closeCartDrawer() {
		if (!drawer) return;
		drawer.classList.remove('is-open');
		drawer.setAttribute('aria-hidden', 'true');
		triggers.forEach(function (t) {
			t.setAttribute('aria-expanded', 'false');
		});
		document.body.style.overflow = '';
	}

	triggers.forEach(function (btn) {
		btn.addEventListener('click', openCartDrawer);
	});

	if (drawer) {
		drawer.querySelectorAll('[data-cart-close]').forEach(function (el) {
			el.addEventListener('click', closeCartDrawer);
		});
	}

	$(document.body).on('added_to_cart', function () {
		openCartDrawer();
	});

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			closeCartDrawer();
		}
	});
})(jQuery);
