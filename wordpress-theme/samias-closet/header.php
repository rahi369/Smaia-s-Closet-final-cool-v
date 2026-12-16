<?php
/**
 * The header template for SAMIA'S CLOSET.
 *
 * Enforces right-side hamburger menu trigger on both desktop and mobile,
 * keeping the top bar clean with the brand mark on the left and utilities + menu trigger on the right.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<link rel="profile" href="https://gmpg.org/xfn/11" />
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'sc-body' ); ?>>
<?php wp_body_open(); ?>

<a class="skip-link screen-reader-text" href="#primary">
	<?php esc_html_e( 'Skip to content', 'samias-closet' ); ?>
</a>

<?php get_template_part( 'template-parts/header/announcement-bar' ); ?>

<header id="masthead" class="sc-header" role="banner">
	<div class="sc-container sc-header__inner">
		<div class="sc-header__brand">
			<?php samias_closet_render_logo( 'header' ); ?>
		</div>

		<div class="sc-header__utilities">
			<button type="button"
				class="sc-icon-btn sc-search-trigger"
				aria-controls="sc-search-overlay"
				aria-expanded="false"
				aria-label="<?php esc_attr_e( 'Search catalog', 'samias-closet' ); ?>">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
					<circle cx="11" cy="11" r="7" />
					<line x1="20" y1="20" x2="16.2" y2="16.2" />
				</svg>
			</button>

			<?php if ( class_exists( 'WooCommerce' ) ) : ?>
				<a href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"
				   class="sc-icon-btn sc-account-link"
				   aria-label="<?php esc_attr_e( 'My Account', 'samias-closet' ); ?>">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
						<circle cx="12" cy="8" r="4" />
						<path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
					</svg>
				</a>

				<?php
				$wishlist_url = samias_closet_get_wishlist_url();
				if ( ! $wishlist_url && function_exists( 'wc_get_account_endpoint_url' ) && class_exists( 'SC_My_Account' ) ) {
					$wishlist_url = wc_get_account_endpoint_url( 'wishlist' );
				}
				if ( $wishlist_url ) :
					?>
					<a href="<?php echo esc_url( $wishlist_url ); ?>"
					   class="sc-icon-btn sc-wishlist-link"
					   aria-label="<?php esc_attr_e( 'Wishlist', 'samias-closet' ); ?>">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
							<path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 7.8 4 4.5 7.4 4.5c2 0 3.7 1 4.6 2.5.9-1.5 2.6-2.5 4.6-2.5 3.4 0 5.8 3.3 4.6 6.8-1.7 4.5-9.2 9.2-9.2 9.2z" />
						</svg>
					</a>
				<?php endif; ?>

				<?php $cart_count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0; ?>
				<button type="button"
					class="sc-bag-trigger"
					aria-controls="sc-cart-drawer"
					aria-expanded="false"
					aria-label="<?php esc_attr_e( 'Open shopping bag', 'samias-closet' ); ?>">
					<span><?php esc_html_e( 'Cart', 'samias-closet' ); ?></span>
					<span class="sc-bag-count tabular-nums" data-count="<?php echo esc_attr( absint( $cart_count ) ); ?>">
						<?php echo esc_html( absint( $cart_count ) ); ?>
					</span>
				</button>
			<?php endif; ?>

			<button type="button"
				class="sc-icon-btn sc-header__menu-toggle"
				aria-controls="sc-mobile-drawer"
				aria-expanded="false"
				aria-label="<?php esc_attr_e( 'Open navigation menu', 'samias-closet' ); ?>">
				<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
					<line x1="3" y1="6.5" x2="21" y2="6.5" />
					<line x1="3" y1="12" x2="21" y2="12" />
					<line x1="3" y1="17.5" x2="21" y2="17.5" />
				</svg>
			</button>
		</div>
	</div>
</header>

<?php
get_template_part( 'template-parts/header/mobile-drawer' );
get_template_part( 'template-parts/header/search-overlay' );
