<?php
/**
 * Editorial Homepage Template for SAMIA'S CLOSET.
 *
 * Restrains homepage strictly to editorial showcase sections while keeping
 * dedicated collections, special offers, About, Contact Rahi, Wishlist,
 * Cart, and My Account on their own dedicated WordPress/WooCommerce routes.
 *
 * @package SamiasCloset
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<main id="primary" class="sc-main sc-home">
	<?php
	get_template_part( 'template-parts/home/hero' );
	get_template_part( 'template-parts/home/collections' );
	get_template_part( 'template-parts/home/recommendations' );
	get_template_part( 'template-parts/home/brand-story' );
	get_template_part( 'template-parts/home/newsletter' );
	?>
</main>
<?php
get_footer();
