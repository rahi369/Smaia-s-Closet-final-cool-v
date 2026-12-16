<?php
/**
 * Main fallback template.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-page-wrap">
		<?php if ( have_posts() ) : ?>
			<div class="sc-editorial-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					?>
					<article id="post-<?php the_ID(); ?>" <?php post_class( 'sc-editorial-card' ); ?>>
						<?php if ( has_post_thumbnail() ) : ?>
							<a href="<?php the_permalink(); ?>" class="sc-editorial-card__media">
								<?php the_post_thumbnail( 'sc-product-card', array( 'loading' => 'lazy' ) ); ?>
							</a>
						<?php endif; ?>
						<header class="sc-editorial-card__header">
							<p class="sc-kicker"><?php echo esc_html( get_the_date() ); ?></p>
							<h2 class="sc-editorial-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
						</header>
						<div class="sc-editorial-card__excerpt"><?php the_excerpt(); ?></div>
					</article>
				<?php endwhile; ?>
			</div>
			<?php the_posts_pagination(); ?>
		<?php else : ?>
			<section class="sc-empty-state">
				<h1><?php esc_html_e( 'Nothing found here yet', 'samias-closet' ); ?></h1>
				<p><?php esc_html_e( 'Return to the main collection or try a refined search.', 'samias-closet' ); ?></p>
				<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="sc-btn sc-btn--primary"><?php esc_html_e( 'Return Home', 'samias-closet' ); ?></a>
			</section>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
