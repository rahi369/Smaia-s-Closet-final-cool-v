<?php
/**
 * Homepage Trending Products Section (Queries WooCommerce products ordered by recent sales & views).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

$trending_query = new WC_Product_Query(
	array(
		'status'  => 'publish',
		'limit'   => 3,
		'orderby' => 'rating',
		'order'   => 'DESC',
	)
);
$products = $trending_query->get_products();

if ( empty( $products ) ) {
	return;
}
?>
<section class="sc-section sc-trending" aria-labelledby="sc-trending-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'In Conversation', 'samias-closet' ); ?></p>
				<h2 id="sc-trending-heading" class="sc-section-title"><?php esc_html_e( 'Trending Now', 'samias-closet' ); ?></h2>
			</div>
			<a href="<?php echo esc_url( add_query_arg( 'orderby', 'rating', wc_get_page_permalink( 'shop' ) ) ); ?>" class="sc-text-link">
				<?php esc_html_e( 'View All', 'samias-closet' ); ?>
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
