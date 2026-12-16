<?php
/**
 * Homepage Best Sellers Section (Ordered by real WooCommerce total_sales).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

$best_query = new WC_Product_Query(
	array(
		'status'   => 'publish',
		'limit'    => 3,
		'meta_key' => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
		'orderby'  => 'meta_value_num',
		'order'    => 'DESC',
	)
);
$products = $best_query->get_products();
if ( empty( $products ) ) {
	return;
}
?>
<section class="sc-section sc-best-sellers" aria-labelledby="sc-bestsellers-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Client Favorites', 'samias-closet' ); ?></p>
				<h2 id="sc-bestsellers-heading" class="sc-section-title"><?php esc_html_e( 'Best Sellers', 'samias-closet' ); ?></h2>
			</div>
			<a href="<?php echo esc_url( add_query_arg( 'orderby', 'popularity', wc_get_page_permalink( 'shop' ) ) ); ?>" class="sc-text-link">
				<?php esc_html_e( 'Shop Most Loved', 'samias-closet' ); ?>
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
