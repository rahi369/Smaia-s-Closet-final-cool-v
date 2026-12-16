<?php
/**
 * Single Product Detail Template.
 *
 * @package SamiasCloset
 * @version 1.6.4
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

do_action( 'woocommerce_before_main_content' );

while ( have_posts() ) :
	the_post();
	global $product;
	?>
	<div class="sc-pdp-breadcrumbs">
		<?php samias_closet_render_breadcrumbs(); ?>
	</div>

	<?php do_action( 'woocommerce_before_single_product' ); ?>

	<div id="product-<?php the_ID(); ?>" <?php wc_product_class( 'sc-pdp', $product ); ?>>
		<div class="sc-pdp__layout">
			<div class="sc-pdp__gallery">
				<?php do_action( 'woocommerce_before_single_product_summary' ); ?>
			</div>

			<div class="sc-pdp__summary summary entry-summary">
				<?php
				do_action( 'woocommerce_single_product_summary' );
				samias_closet_render_wishlist_button( $product->get_id() );
				?>
				<div class="sc-pdp__reassurance">
					<p><?php esc_html_e( 'Complimentary insured courier delivery on orders over $250.', 'samias-closet' ); ?></p>
					<p><?php esc_html_e( '14-day atelier returns with prepaid collection.', 'samias-closet' ); ?></p>
				</div>
			</div>
		</div>

		<div class="sc-pdp__details">
			<?php do_action( 'woocommerce_after_single_product_summary' ); ?>
		</div>
	</div>

	<?php do_action( 'woocommerce_after_single_product' ); ?>
<?php
endwhile;

do_action( 'woocommerce_after_main_content' );

get_footer( 'shop' );
