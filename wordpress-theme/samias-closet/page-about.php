<?php
/**
 * Template Name: About SAMIA'S CLOSET
 *
 * Dedicated editorial About page preserving the real business identity:
 * Brand: SAMIA'S CLOSET | Owner: Md. Humaun Husen Rahi | Rajnagar, Moulvibazar, Bangladesh.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();

$img_id     = absint( get_theme_mod( 'sc_story_image', 0 ) );
$img_url    = $img_id ? wp_get_attachment_image_url( $img_id, 'large' ) : samias_closet_get_placeholder_url( 'story' );
$owner_av   = absint( get_theme_mod( 'sc_owner_avatar', 0 ) );
$avatar_url = $owner_av ? wp_get_attachment_image_url( $owner_av, 'thumbnail' ) : '';
?>
<main id="primary" class="sc-main">
	<section class="sc-section sc-about-page" aria-labelledby="sc-about-heading">
		<div class="sc-container sc-brand-story__grid">
			<div class="sc-brand-story__content">
				<div style="margin-bottom: 1.25rem; display: flex; align-items: center; gap: 1rem;">
					<?php samias_closet_render_logo( 'showcase' ); ?>
					<?php if ( $avatar_url ) : ?>
						<img src="<?php echo esc_url( $avatar_url ); ?>" alt="<?php esc_attr_e( 'Md. Humaun Husen Rahi', 'samias-closet' ); ?>" style="width: 56px; height: 56px; object-fit: cover; border: 1px solid var(--sc-border-hairline);" />
					<?php endif; ?>
				</div>
				<p class="sc-kicker"><?php esc_html_e( 'Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ); ?></p>
				<h1 id="sc-about-heading" class="sc-page-title"><?php esc_html_e( "About SAMIA'S CLOSET", 'samias-closet' ); ?></h1>
				<p class="sc-brand-story__body">
					<?php esc_html_e( "SAMIA'S CLOSET is an independent men's and women's clothing and fashion house led by owner Md. Humaun Husen Rahi in Rajnagar, Moulvibazar, Bangladesh.", 'samias-closet' ); ?>
				</p>
				<p class="sc-brand-story__body">
					<?php esc_html_e( 'Every collection balances understated proportion, natural textiles, and attentive tailoring built for everyday refinement across seasonal wardrobes.', 'samias-closet' ); ?>
				</p>
				<div class="sc-brand-story__pillars">
					<span><?php esc_html_e( 'Owner: Md. Humaun Husen Rahi', 'samias-closet' ); ?></span>
					<span aria-hidden="true">·</span>
					<span><?php esc_html_e( "Men's & Women's Fashion", 'samias-closet' ); ?></span>
					<span aria-hidden="true">·</span>
					<span><?php esc_html_e( 'Rajnagar, Moulvibazar, Bangladesh', 'samias-closet' ); ?></span>
				</div>
				<div style="margin-top: 2rem;">
					<a href="<?php echo esc_url( samias_closet_get_page_url_by_slug( 'contact' ) ); ?>" class="sc-btn sc-btn--primary">
						<?php esc_html_e( 'Direct Contact with Rahi', 'samias-closet' ); ?>
					</a>
				</div>
			</div>

			<figure class="sc-brand-story__media">
				<img src="<?php echo esc_url( $img_url ); ?>" alt="<?php esc_attr_e( "SAMIA'S CLOSET — Rajnagar, Moulvibazar, Bangladesh", 'samias-closet' ); ?>" loading="lazy" />
			</figure>
		</div>

		<?php
		while ( have_posts() ) :
			the_post();
			$content = trim( get_the_content() );
			if ( ! empty( $content ) ) :
				?>
				<div class="sc-container" style="margin-top: 3rem;">
					<div class="sc-entry-content"><?php the_content(); ?></div>
				</div>
				<?php
			endif;
		endwhile;
		?>
	</section>
</main>
<?php
get_footer();
