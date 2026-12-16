<?php
/**
 * Single Editorial Post Template.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-page-wrap sc-single-wrap">
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<article id="post-<?php the_ID(); ?>" <?php post_class( 'sc-single-article' ); ?>>
				<header class="sc-single-header">
					<p class="sc-kicker">
						<?php echo esc_html( get_the_date() ); ?> · <?php the_category( ', ' ); ?>
					</p>
					<h1 class="sc-single-title"><?php the_title(); ?></h1>
				</header>

				<?php if ( has_post_thumbnail() ) : ?>
					<figure class="sc-single-media">
						<?php the_post_thumbnail( 'sc-promo-wide' ); ?>
					</figure>
				<?php endif; ?>

				<div class="sc-entry-content sc-prose">
					<?php the_content(); ?>
				</div>
			</article>
		<?php endwhile; ?>
	</div>
</main>
<?php
get_footer();
