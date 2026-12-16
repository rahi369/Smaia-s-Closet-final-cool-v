<?php
/**
 * Homepage Editorial Fashion Stories Section (Queries real published WordPress posts).
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

$stories = new WP_Query(
	array(
		'post_type'           => 'post',
		'post_status'         => 'publish',
		'posts_per_page'      => 3,
		'ignore_sticky_posts' => true,
	)
);

if ( ! $stories->have_posts() ) {
	return;
}
?>
<section class="sc-section sc-stories" aria-labelledby="sc-stories-heading">
	<div class="sc-container">
		<div class="sc-section-header">
			<div>
				<p class="sc-kicker"><?php esc_html_e( 'Atelier Journal', 'samias-closet' ); ?></p>
				<h2 id="sc-stories-heading" class="sc-section-title"><?php esc_html_e( 'Editorial Fashion Stories', 'samias-closet' ); ?></h2>
			</div>
			<?php
			$posts_page = get_option( 'page_for_posts' );
			if ( $posts_page ) :
				?>
				<a href="<?php echo esc_url( get_permalink( $posts_page ) ); ?>" class="sc-text-link">
					<?php esc_html_e( 'Read Journal', 'samias-closet' ); ?>
				</a>
			<?php endif; ?>
		</div>

		<div class="sc-editorial-grid">
			<?php
			while ( $stories->have_posts() ) :
				$stories->the_post();
				?>
				<article id="post-<?php the_ID(); ?>" <?php post_class( 'sc-editorial-card' ); ?>>
					<a href="<?php the_permalink(); ?>" class="sc-editorial-card__media">
						<?php if ( has_post_thumbnail() ) : ?>
							<?php the_post_thumbnail( 'sc-product-card', array( 'loading' => 'lazy' ) ); ?>
						<?php else : ?>
							<img src="<?php echo esc_url( samias_closet_get_placeholder_url( 'story' ) ); ?>" alt="<?php the_title_attribute(); ?>" loading="lazy" />
						<?php endif; ?>
					</a>
					<p class="sc-kicker"><?php echo esc_html( get_the_date() ); ?></p>
					<h3 class="sc-editorial-card__title">
						<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
					</h3>
					<div class="sc-editorial-card__excerpt"><?php the_excerpt(); ?></div>
				</article>
				<?php
			endwhile;
			wp_reset_postdata();
			?>
		</div>
	</div>
</section>
