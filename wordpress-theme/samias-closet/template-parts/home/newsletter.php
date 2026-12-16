<?php
/**
 * Homepage Private List Newsletter Subscription Section.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;
?>
<section class="sc-section sc-newsletter" aria-labelledby="sc-newsletter-heading">
	<div class="sc-container sc-newsletter__inner">
		<div class="sc-newsletter__copy">
			<p class="sc-kicker"><?php esc_html_e( 'The Private List', 'samias-closet' ); ?></p>
			<h2 id="sc-newsletter-heading" class="sc-section-title"><?php esc_html_e( 'Receive seasonal lookbooks and early capsule access.', 'samias-closet' ); ?></h2>
			<p class="sc-newsletter__desc"><?php esc_html_e( 'Thoughtful dispatches only. Never daily noise.', 'samias-closet' ); ?></p>
		</div>

		<form id="sc-newsletter-form" class="sc-newsletter__form" method="post" novalidate>
			<label for="sc-newsletter-email" class="screen-reader-text"><?php esc_html_e( 'Email address', 'samias-closet' ); ?></label>
			<input type="email"
				id="sc-newsletter-email"
				name="email"
				required
				placeholder="<?php esc_attr_e( 'Enter your email address', 'samias-closet' ); ?>"
				class="sc-newsletter__input" />
			<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Subscribe', 'samias-closet' ); ?></button>
			<p id="sc-newsletter-feedback" class="sc-newsletter__feedback" aria-live="polite"></p>
		</form>
	</div>
</section>
