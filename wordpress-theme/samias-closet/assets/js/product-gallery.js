(function ($) {
	'use strict';

	$(function () {
		const $form = $('.variations_form');
		if (!$form.length) return;

		$form.find('.sc-swatch-group').each(function () {
			const $group = $(this);
			const $select = $group.find('select');
			if (!$select.length) return;

			$select.addClass('screen-reader-text');

			const $pills = $('<div class="sc-swatch-pills" role="group"></div>');

			$select.find('option').each(function () {
				const val = $(this).val();
				const label = $(this).text();
				if (!val) return;

				const $btn = $('<button type="button" class="sc-swatch-btn"></button>')
					.text(label)
					.attr('data-value', val)
					.attr('aria-pressed', $select.val() === val ? 'true' : 'false');

				if ($select.val() === val) {
					$btn.addClass('is-selected');
				}

				$btn.on('click', function () {
					const nextVal = $select.val() === val ? '' : val;
					$select.val(nextVal).trigger('change');
				});

				$pills.append($btn);
			});

			$group.append($pills);

			$select.on('change', function () {
				const current = $select.val();
				$pills.find('.sc-swatch-btn').each(function () {
					const isSelected = $(this).attr('data-value') === current;
					$(this).toggleClass('is-selected', isSelected);
					$(this).attr('aria-pressed', isSelected ? 'true' : 'false');
				});
			});
		});
	});
})(jQuery);
