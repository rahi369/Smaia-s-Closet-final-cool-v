(function () {
	'use strict';

	const announcement = document.getElementById('sc-announcement-bar');
	const dismissBtn = announcement ? announcement.querySelector('.sc-announcement__close') : null;

	if (announcement && dismissBtn) {
		try {
			if (window.sessionStorage.getItem('sc_announcement_dismissed') === '1') {
				announcement.classList.add('is-dismissed');
			}
		} catch (e) {}

		dismissBtn.addEventListener('click', function () {
			announcement.classList.add('is-dismissed');
			try {
				window.sessionStorage.setItem('sc_announcement_dismissed', '1');
			} catch (e) {}
		});
	}

	const navDrawer = document.getElementById('sc-mobile-drawer');
	const menuToggle = document.querySelector('.sc-header__menu-toggle');

	function setDrawerState(drawer, trigger, open) {
		if (!drawer) return;
		drawer.classList.toggle('is-open', open);
		drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
		if (trigger) {
			trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
		document.body.style.overflow = open ? 'hidden' : '';
	}

	if (navDrawer && menuToggle) {
		menuToggle.addEventListener('click', function () {
			setDrawerState(navDrawer, menuToggle, true);
		});
		navDrawer.querySelectorAll('[data-drawer-close]').forEach(function (el) {
			el.addEventListener('click', function () {
				setDrawerState(navDrawer, menuToggle, false);
			});
		});
		navDrawer.querySelectorAll('.sc-mobile-nav__list a').forEach(function (link) {
			link.addEventListener('click', function () {
				setDrawerState(navDrawer, menuToggle, false);
			});
		});
	}

	// Newsletter AJAX submission.
	const newsletterForm = document.getElementById('sc-newsletter-form');
	const feedbackEl = document.getElementById('sc-newsletter-feedback');
	if (newsletterForm && window.scThemeData) {
		newsletterForm.addEventListener('submit', function (event) {
			event.preventDefault();
			const emailInput = document.getElementById('sc-newsletter-email');
			if (!emailInput || !emailInput.value.trim()) return;

			const formData = new FormData();
			formData.append('action', 'samias_closet_newsletter');
			formData.append('nonce', window.scThemeData.nonce);
			formData.append('email', emailInput.value.trim());

			fetch(window.scThemeData.ajaxUrl, {
				method: 'POST',
				credentials: 'same-origin',
				body: formData,
			})
				.then(function (res) {
					return res.json();
				})
				.then(function (payload) {
					if (feedbackEl) {
						feedbackEl.textContent = (payload && payload.data && payload.data.message) || '';
					}
					if (payload && payload.success) {
						newsletterForm.reset();
					}
				})
				.catch(function () {
					if (feedbackEl) {
						feedbackEl.textContent = window.scThemeData.i18n.newsletterError;
					}
				});
		});
	}

	// Direct Contact with Rahi AJAX submission.
	const contactForm = document.getElementById('sc-direct-contact-form');
	const contactFeedback = document.getElementById('sc-contact-feedback');
	if (contactForm && window.scThemeData) {
		contactForm.addEventListener('submit', function (event) {
			event.preventDefault();
			const formData = new FormData(contactForm);
			formData.append('action', 'samias_closet_direct_contact');
			formData.append('nonce', window.scThemeData.nonce);

			fetch(window.scThemeData.ajaxUrl, {
				method: 'POST',
				credentials: 'same-origin',
				body: formData,
			})
				.then(function (res) {
					return res.json();
				})
				.then(function (payload) {
					if (contactFeedback) {
						contactFeedback.textContent = (payload && payload.data && payload.data.message) || '';
					}
					if (payload && payload.success) {
						contactForm.reset();
					}
				})
				.catch(function () {
					if (contactFeedback) {
						contactFeedback.textContent = window.scThemeData.i18n.newsletterError;
					}
				});
		});
	}

	document.addEventListener('keydown', function (event) {
		if (event.key === 'Escape') {
			setDrawerState(navDrawer, menuToggle, false);
		}
	});
})();
