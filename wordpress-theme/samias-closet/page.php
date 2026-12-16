<?php
/**
 * Standard Page Template (supports Gutenberg, Cart, Checkout, My Account, and Editorial pages).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main">
	<div class="sc-container sc-page-wrap">
		<?php
		while ( have_posts() ) :
			the_post();
			?>
			<article id="post-<?php the_ID(); ?>" <?php post_class( 'sc-page-article' ); ?>>
				<header class="sc-page-header">
					<h1 class="sc-page-title"><?php the_title(); ?></h1>
				</header>
				<div class="sc-entry-content">
					<?php
					the_content();
					wp_link_pages(
						array(
							'before' => '<div class="sc-page-links">' . esc_html__( 'Pages:', 'samias-closet' ),
							'after'  => '</div>',
						)
					);
					?>
				</div>
			</article>
		<?php endwhile; ?>
	</div>
</main>
<?php
get_footer();
