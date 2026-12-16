<?php
/**
 * Homepage Shop by Collection Section.
 *
 * Links dynamically to WooCommerce product categories and curated queries.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$shop_url = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );

$collections = array(
	array(
		'slug'        => 'women',
		'title'       => __( 'Women’s Collection', 'samias-closet' ),
		'subtitle'    => __( 'Fluid tailoring & silk', 'samias-closet' ),
		'placeholder' => 'women',
		'query_arg'   => '',
	),
	array(
		'slug'        => 'men',
		'title'       => __( 'Men’s Collection', 'samias-closet' ),
		'subtitle'    => __( 'Structured wool & linen', 'samias-closet' ),
		'placeholder' => 'men',
		'query_arg'   => '',
	),
	array(
		'slug'        => 'new-arrivals',
		'title'       => __( 'New Arrivals', 'samias-closet' ),
		'subtitle'    => __( 'Latest atelier releases', 'samias-closet' ),
		'placeholder' => 'product',
		'query_arg'   => add_query_arg( 'orderby', 'date', $shop_url ),
	),
	array(
		'slug'        => 'best-sellers',
		'title'       => __( 'Best Sellers', 'samias-closet' ),
		'subtitle'    => __( 'Client signature pieces', 'samias-closet' ),
		'placeholder' => 'product',
		'query_arg'   => add_query_arg( 'orderby', 'popularity', $shop_url ),
	),
);
?>
<section class="sc-section sc-collections" aria-labelledby="sc-collections-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Curated Departments', 'samias-closet' ); ?></p>
				<h2 id="sc-collections-heading" class="sc-section-title"><?php esc_html_e( 'Shop by Collection', 'samias-closet' ); ?></h2>
			</div>
			<a href="<?php echo esc_url( $shop_url ); ?>" class="sc-text-link"><?php esc_html_e( 'View Full Archive', 'samias-closet' ); ?></a>
		</div>

		<div class="sc-collections__grid">
			<?php
			foreach ( $collections as $item ) :
				$term     = taxonomy_exists( 'product_cat' ) ? get_term_by( 'slug', $item['slug'], 'product_cat' ) : false;
				$link_url = $item['query_arg'] ? $item['query_arg'] : $shop_url;
				$img_url  = samias_closet_get_placeholder_url( $item['placeholder'] );

				if ( $term && ! is_wp_error( $term ) ) {
					$term_link = get_term_link( $term );
					if ( ! is_wp_error( $term_link ) ) {
						$link_url = $term_link;
					}
					$thumb_id = absint( get_term_meta( $term->term_id, 'thumbnail_id', true ) );
					if ( $thumb_id ) {
						$img_url = wp_get_attachment_image_url( $thumb_id, 'sc-collection-tile' );
					}
				}
				?>
				<a href="<?php echo esc_url( $link_url ); ?>" class="sc-collection-card">
					<div class="sc-collection-card__media">
						<img src="<?php echo esc_url( $img_url ); ?>"
							alt="<?php echo esc_attr( $item['title'] ); ?>"
							loading="lazy" />
					</div>
					<div class="sc-collection-card__meta">
						<h3 class="sc-collection-card__title"><?php echo esc_html( $item['title'] ); ?></h3>
						<p class="sc-collection-card__sub"><?php echo esc_html( $item['subtitle'] ); ?></p>
					</div>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>
