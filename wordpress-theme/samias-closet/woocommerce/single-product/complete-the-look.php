<?php
/**
 * Complete The Look Module for Single Product Pages.
 *
 * Uses admin-curated `_sc_complete_look_ids` meta (from SAMIA'S CLOSET Core)
 * or WooCommerce cross-sells/upsells — never invents fake matches.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

global $product;

if ( ! is_a( $product, 'WC_Product' ) ) {
	return;
}

$curated_ids = $product->get_meta( '_sc_complete_look_ids', true );
if ( ! is_array( $curated_ids ) || empty( $curated_ids ) ) {
	$curated_ids = $product->get_cross_sell_ids();
}
if ( empty( $curated_ids ) ) {
	$curated_ids = $product->get_upsell_ids();
}

$curated_ids = array_slice( array_filter( array_map( 'absint', (array) $curated_ids ) ), 0, 3 );

if ( empty( $curated_ids ) ) {
	return;
}

$look_products = wc_get_products(
	array(
		'include' => $curated_ids,
		'status'  => 'publish',
		'orderby' => 'post__in',
	)
);

if ( empty( $look_products ) ) {
	return;
}
?>
<section class="sc-complete-look" aria-labelledby="sc-complete-look-heading">
	<div class="sc-section-header">
		<div>
			<p class="sc-kicker"><?php esc_html_e( 'Curated Styling', 'samias-closet' ); ?></p>
			<h2 id="sc-complete-look-heading" class="sc-section-title"><?php esc_html_e( 'Complete The Look', 'samias-closet' ); ?></h2>
		</div>
	</div>

	<ul class="products columns-3 sc-product-grid">
		<?php
		foreach ( $look_products as $look_item ) {
			$post_object = get_post( $look_item->get_id() );
			setup_postdata( $GLOBALS['post'] =& $post_object ); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
			wc_get_template_part( 'content', 'product' );
		}
		wp_reset_postdata();
		?>
	</ul>
</section>
