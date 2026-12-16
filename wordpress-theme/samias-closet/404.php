<?php
/**
 * 404 Not Found Template.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-empty-state">
		<p class="sc-kicker">404</p>
		<h1 class="sc-page-title"><?php esc_html_e( 'This page is no longer in the archive.', 'samias-closet' ); ?></h1>
		<p><?php esc_html_e( 'Explore our current womenswear and menswear collections or search below.', 'samias-closet' ); ?></p>
		<div class="sc-empty-state__actions">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Return Home', 'samias-closet' ); ?></a>
			<?php if ( class_exists( 'WooCommerce' ) ) : ?>
				<a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>" class="sc-btn sc-btn--secondary"><?php esc_html_e( 'Browse Shop', 'samias-closet' ); ?></a>
			<?php endif; ?>
		</div>
	</div>
</main>
<?php
get_footer();
