<?php
/**
 * Search Results Template.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-page-wrap">
		<header class="sc-archive-header">
			<p class="sc-kicker"><?php esc_html_e( 'Search Results', 'samias-closet' ); ?></p>
			<h1 class="sc-archive-title">
				<?php
				printf(
					/* translators: %s: search query */
					esc_html__( 'Results for “%s”', 'samias-closet' ),
					'<span>' . esc_html( get_search_query() ) . '</span>'
				);
				?>
			</h1>
		</header>

		<?php if ( have_posts() ) : ?>
			<div class="sc-editorial-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					if ( 'product' === get_post_type() && function_exists( 'wc_get_template_part' ) ) {
						wc_get_template_part( 'content', 'product' );
					} else {
						?>
						<article id="post-<?php the_ID(); ?>" <?php post_class( 'sc-editorial-card' ); ?>>
							<header class="sc-editorial-card__header">
								<p class="sc-kicker"><?php echo esc_html( get_post_type_object( get_post_type() )->labels->singular_name ); ?></p>
								<h2 class="sc-editorial-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
							</header>
							<div class="sc-editorial-card__excerpt"><?php the_excerpt(); ?></div>
						</article>
						<?php
					}
				endwhile;
				?>
			</div>
			<?php the_posts_pagination(); ?>
		<?php else : ?>
			<section class="sc-empty-state">
				<p><?php esc_html_e( 'No garments or editorial articles matched your query.', 'samias-closet' ); ?></p>
				<?php get_search_form(); ?>
			</section>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
