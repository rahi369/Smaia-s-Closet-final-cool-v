<?php
/**
 * Shop & Product Category Archive Template.
 *
 * @package SamiasCloset
 * @version 8.6.0
 */

defined( 'ABSPATH' ) || exit;

get_header( 'shop' );

do_action( 'woocommerce_before_main_content' );
?>

<header class="sc-shop-header">
	<?php samias_closet_render_breadcrumbs(); ?>
	<div class="sc-shop-header__row">
		<div>
			<?php if ( apply_filters( 'woocommerce_show_page_title', true ) ) : ?>
				<h1 class="woocommerce-products-header__title sc-shop-title"><?php woocommerce_page_title(); ?></h1>
			<?php endif; ?>
			<?php do_action( 'woocommerce_archive_description' ); ?>
		</div>
	</div>
</header>

<div class="sc-shop-layout <?php echo is_active_sidebar( 'sc-shop-filters' ) ? 'sc-shop-layout--with-filters' : ''; ?>">
	<?php if ( is_active_sidebar( 'sc-shop-filters' ) ) : ?>
		<aside id="sc-shop-filters" class="sc-shop-filters" aria-label="<?php esc_attr_e( 'Product Filters', 'samias-closet' ); ?>">
			<div class="sc-shop-filters__header">
				<span class="sc-kicker"><?php esc_html_e( 'Refine Selection', 'samias-closet' ); ?></span>
			</div>
			<?php dynamic_sidebar( 'sc-shop-filters' ); ?>
		</aside>
	<?php endif; ?>

	<div class="sc-shop-results">
		<?php
		if ( woocommerce_product_loop() ) {
			echo '<div class="sc-shop-toolbar">';
			do_action( 'woocommerce_before_shop_loop' );
			echo '</div>';

			woocommerce_product_loop_start();

			if ( wc_get_loop_prop( 'total' ) ) {
				while ( have_posts() ) {
					the_post();
					do_action( 'woocommerce_shop_loop' );
					wc_get_template_part( 'content', 'product' );
				}
			}

			woocommerce_product_loop_end();

			do_action( 'woocommerce_after_shop_loop' );
		} else {
			do_action( 'woocommerce_no_products_found' );
		}
		?>
	</div>
</div>

<?php
do_action( 'woocommerce_after_main_content' );

get_footer( 'shop' );
