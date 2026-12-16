<?php
/**
 * Archive Template for Editorial Journal Categories & Tags.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-page-wrap">
		<header class="sc-archive-header">
			<p class="sc-kicker"><?php esc_html_e( 'Editorial Archive', 'samias-closet' ); ?></p>
			<h1 class="sc-archive-title"><?php the_archive_title(); ?></h1>
			<?php the_archive_description( '<div class="sc-archive-desc">', '</div>' ); ?>
		</header>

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
			<p><?php esc_html_e( 'No entries found in this archive.', 'samias-closet' ); ?></p>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
