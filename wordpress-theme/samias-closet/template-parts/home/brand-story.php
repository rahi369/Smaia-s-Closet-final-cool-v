<?php
/**
 * Homepage Brand Story Editorial Section.
 *
 * Uses real business identity: SAMIA'S CLOSET by Md. Humaun Husen Rahi, Rajnagar, Moulvibazar, Bangladesh.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$kicker  = get_theme_mod( 'sc_story_kicker', __( 'Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ) );
$title   = get_theme_mod( 'sc_story_title', __( 'Dressed in quiet permanence, never seasonal noise.', 'samias-closet' ) );
$body    = get_theme_mod( 'sc_story_body', __( "SAMIA'S CLOSET is led by Md. Humaun Husen Rahi in Rajnagar, Moulvibazar, Bangladesh—crafting considered men's and women's fashion with natural fibers, refined proportion, and lasting comfort.", 'samias-closet' ) );
$img_id  = absint( get_theme_mod( 'sc_story_image', 0 ) );
$img_url = $img_id ? wp_get_attachment_image_url( $img_id, 'large' ) : samias_closet_get_placeholder_url( 'story' );
?>
<section id="brand-story" class="sc-section sc-brand-story" aria-labelledby="sc-story-heading">
	<div class="sc-container sc-brand-story__grid">
		<figure class="sc-brand-story__media">
			<img src="<?php echo esc_url( $img_url ); ?>"
				alt="<?php echo esc_attr( $title ); ?>"
				loading="lazy" />
			<?php if ( ! $img_id ) : ?>
				<figcaption class="sc-placeholder-caption">
					<?php esc_html_e( 'Replaceable House Image · Customize → Brand Story', 'samias-closet' ); ?>
				</figcaption>
			<?php endif; ?>
		</figure>

		<div class="sc-brand-story__content">
			<?php if ( ! empty( $kicker ) ) : ?>
				<p class="sc-kicker"><?php echo esc_html( $kicker ); ?></p>
			<?php endif; ?>
			<h2 id="sc-story-heading" class="sc-brand-story__title"><?php echo esc_html( $title ); ?></h2>
			<p class="sc-brand-story__body"><?php echo esc_html( $body ); ?></p>
			<div class="sc-brand-story__pillars">
				<span><?php esc_html_e( 'Owner: Md. Humaun Husen Rahi', 'samias-closet' ); ?></span>
				<span aria-hidden="true">·</span>
				<span><?php esc_html_e( "Men's & Women's Fashion", 'samias-closet' ); ?></span>
				<span aria-hidden="true">·</span>
				<span><?php esc_html_e( 'Rajnagar, Moulvibazar', 'samias-closet' ); ?></span>
			</div>
			<div style="margin-top: 1.75rem;">
				<a href="<?php echo esc_url( samias_closet_get_page_url_by_slug( 'about' ) ); ?>" class="sc-text-link">
					<?php esc_html_e( "Read About SAMIA'S CLOSET", 'samias-closet' ); ?>
				</a>
			</div>
		</div>
	</div>
</section>
