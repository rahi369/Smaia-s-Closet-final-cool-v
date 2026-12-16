<?php
/**
 * Homepage Featured Products Section (Real WooCommerce Query).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

$featured_query = new WC_Product_Query(
	array(
		'status'   => 'publish',
		'limit'    => 6,
		'featured' => true,
		'orderby'  => 'date',
		'order'    => 'DESC',
	)
);
$products = $featured_query->get_products();

// If no products are starred as Featured yet, show latest published store products cleanly.
if ( empty( $products ) ) {
	$fallback_query = new WC_Product_Query(
		array(
			'status'  => 'publish',
			'limit'   => 6,
			'orderby' => 'date',
			'order'   => 'DESC',
		)
	);
	$products = $fallback_query->get_products();
}
?>
<section class="sc-section sc-featured-products" aria-labelledby="sc-featured-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Seasonal Selection', 'samias-closet' ); ?></p>
				<h2 id="sc-featured-heading" class="sc-section-title"><?php esc_html_e( 'Featured Garments', 'samias-closet' ); ?></h2>
			</div>
			<a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>" class="sc-text-link"><?php esc_html_e( 'Explore All', 'samias-closet' ); ?></a>
		</div>

		<?php if ( ! empty( $products ) ) : ?>
			<ul class="products columns-3 sc-product-grid">
				<?php
				foreach ( $products as $wc_product ) {
					$post_object = get_post( $wc_product->get_id() );
					setup_postdata( $GLOBALS['post'] =& $post_object ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
					wc_get_template_part( 'content', 'product' );
				}
				wp_reset_postdata();
				?>
			</ul>
		<?php else : ?>
			<div class="sc-empty-catalog">
				<p><?php esc_html_e( 'Your WooCommerce store catalog is currently empty. Add published products in WordPress Admin → Products to populate Featured Garments automatically.', 'samias-closet' ); ?></p>
			</div>
		<?php endif; ?>
	</div>
</section>
