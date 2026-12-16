<?php
/**
 * Search Overlay with live WooCommerce AJAX suggestions.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;
?>
<div id="sc-search-overlay" class="sc-search-overlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Catalog Search', 'samias-closet' ); ?>">
	<div class="sc-search-overlay__backdrop" data-search-close></div>
	<div class="sc-search-overlay__panel">
		<div class="sc-container">
			<div class="sc-search-overlay__top">
				<span class="sc-kicker"><?php esc_html_e( 'Search SAMIA’S CLOSET', 'samias-closet' ); ?></span>
				<button type="button" class="sc-icon-btn" data-search-close aria-label="<?php esc_attr_e( 'Close search', 'samias-closet' ); ?>">&times;</button>
			</div>

			<form role="search" method="get" class="sc-search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
				<label class="screen-reader-text" for="sc-live-search-input"><?php esc_html_e( 'Search for garments', 'samias-closet' ); ?></label>
				<input type="search"
					id="sc-live-search-input"
					class="sc-search-form__input"
					placeholder="<?php esc_attr_e( 'Search coats, linen shirts, silk dresses…', 'samias-closet' ); ?>"
					value="<?php echo esc_attr( get_search_query() ); ?>"
					name="s"
					autocomplete="off" />
				<?php if ( class_exists( 'WooCommerce' ) ) : ?>
					<input type="hidden" name="post_type" value="product" />
				<?php endif; ?>
				<button type="submit" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Search', 'samias-closet' ); ?></button>
			</form>

			<div id="sc-live-search-results" class="sc-search-results" aria-live="polite"></div>
		</div>
	</div>
</div>
