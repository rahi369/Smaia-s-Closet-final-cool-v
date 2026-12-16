<?php
/**
 * Homepage Limited Edition Section (Queries products tagged 'limited-edition' or category 'limited-edition').
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

$limited_query = new WC_Product_Query(
	array(
		'status'  => 'publish',
		'limit'   => 3,
		'tag'     => array( 'limited-edition' ),
		'orderby' => 'date',
		'order'   => 'DESC',
	)
);
$products = $limited_query->get_products();

if ( empty( $products ) ) {
	return;
}
?>
<section class="sc-section sc-limited-edition" aria-labelledby="sc-limited-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Numbered Atelier Runs', 'samias-closet' ); ?></p>
				<h2 id="sc-limited-heading" class="sc-section-title"><?php esc_html_e( 'Limited Edition', 'samias-closet' ); ?></h2>
			</div>
			<a href="<?php echo esc_url( get_term_link( 'limited-edition', 'product_tag' ) ); ?>" class="sc-text-link">
				<?php esc_html_e( 'View Limited Releases', 'samias-closet' ); ?>
			</a>
		</div>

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
	</div>
</section>
