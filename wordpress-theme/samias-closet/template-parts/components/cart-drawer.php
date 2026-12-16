<?php
/**
 * Slide-Out Shopping Bag Drawer.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;
?>
<aside id="sc-cart-drawer" class="sc-drawer sc-drawer--right" aria-hidden="true" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Shopping Bag', 'samias-closet' ); ?>">
	<div class="sc-drawer__backdrop" data-cart-close></div>
	<div class="sc-drawer__panel">
		<div class="sc-drawer__header">
			<h2 class="sc-drawer__title"><?php esc_html_e( 'Your Shopping Bag', 'samias-closet' ); ?></h2>
			<button type="button" class="sc-icon-btn" data-cart-close aria-label="<?php esc_attr_e( 'Close shopping bag', 'samias-closet' ); ?>">&times;</button>
		</div>

		<div class="sc-drawer__body">
			<div class="sc-mini-cart-inner">
				<?php woocommerce_mini_cart(); ?>
			</div>
		</div>
	</div>
</aside>
