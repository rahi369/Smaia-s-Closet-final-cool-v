<?php
/**
 * Homepage Editorial Hero Section.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$kicker     = get_theme_mod( 'sc_hero_kicker', __( 'Autumn / Winter Collection', 'samias-closet' ) );
$headline   = get_theme_mod( 'sc_hero_headline', __( 'Tailored Restraint for the Modern Wardrobe.', 'samias-closet' ) );
$subcopy    = get_theme_mod( 'sc_hero_subcopy', __( 'Architectural silhouettes crafted in raw silk, Belgian linen, and double-faced merino wool for women and men.', 'samias-closet' ) );
$women_lbl  = get_theme_mod( 'sc_hero_women_label', __( 'Shop Women', 'samias-closet' ) );
$men_lbl    = get_theme_mod( 'sc_hero_men_label', __( 'Shop Men', 'samias-closet' ) );

$shop_url   = class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' );
$women_term = get_term_by( 'slug', 'women', 'product_cat' );
$men_term   = get_term_by( 'slug', 'men', 'product_cat' );

$women_url  = get_theme_mod( 'sc_hero_women_url', '' );
if ( empty( $women_url ) ) {
	$women_url = ( $women_term && ! is_wp_error( $women_term ) ) ? get_term_link( $women_term ) : $shop_url;
}

$men_url = get_theme_mod( 'sc_hero_men_url', '' );
if ( empty( $men_url ) ) {
	$men_url = ( $men_term && ! is_wp_error( $men_term ) ) ? get_term_link( $men_term ) : $shop_url;
}

$hero_img_id  = absint( get_theme_mod( 'sc_hero_image', 0 ) );
$hero_img_url = $hero_img_id ? wp_get_attachment_image_url( $hero_img_id, 'sc-editorial-hero' ) : samias_closet_get_placeholder_url( 'hero' );
$hero_alt     = $hero_img_id ? get_post_meta( $hero_img_id, '_wp_attachment_image_alt', true ) : __( 'SAMIA’S CLOSET editorial campaign replaceable placeholder', 'samias-closet' );
$hero_bg_id   = absint( get_theme_mod( 'sc_hero_bg_image', 0 ) );
$hero_bg_url  = $hero_bg_id ? wp_get_attachment_image_url( $hero_bg_id, 'full' ) : '';
?>
<section class="sc-hero" aria-label="<?php esc_attr_e( 'Editorial Showcase', 'samias-closet' ); ?>"<?php echo $hero_bg_url ? ' style="background-image: linear-gradient(rgba(17,17,17,0.82), rgba(17,17,17,0.9)), url(' . esc_url( $hero_bg_url ) . '); background-size: cover; background-position: center;"' : ''; ?>>
	<div class="sc-container sc-hero__grid">
		<div class="sc-hero__content">
			<?php if ( ! empty( $kicker ) ) : ?>
				<p class="sc-kicker"><?php echo esc_html( $kicker ); ?></p>
			<?php endif; ?>

			<h1 class="sc-hero__title"><?php echo esc_html( $headline ); ?></h1>

			<?php if ( ! empty( $subcopy ) ) : ?>
				<p class="sc-hero__copy"><?php echo esc_html( $subcopy ); ?></p>
			<?php endif; ?>

			<div class="sc-hero__ctas">
				<a href="<?php echo esc_url( $women_url ); ?>" class="sc-btn sc-btn--primary">
					<?php echo esc_html( $women_lbl ); ?>
				</a>
				<a href="<?php echo esc_url( $men_url ); ?>" class="sc-btn sc-btn--secondary">
					<?php echo esc_html( $men_lbl ); ?>
				</a>
			</div>
		</div>

		<div class="sc-hero__media">
			<figure class="sc-hero__frame">
				<img src="<?php echo esc_url( $hero_img_url ); ?>"
					alt="<?php echo esc_attr( $hero_alt ? $hero_alt : $headline ); ?>"
					fetchpriority="high"
					decoding="async" />
				<?php if ( ! $hero_img_id ) : ?>
					<figcaption class="sc-placeholder-caption">
						<?php esc_html_e( 'Editorial Placeholder · Upload campaign photo in Customize → Editorial Hero', 'samias-closet' ); ?>
					</figcaption>
				<?php endif; ?>
			</figure>
		</div>
	</div>
</section>
