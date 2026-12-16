<?php
/**
 * SAMIA'S CLOSET functions and modular definitions.
 *
 * @package SamiasCloset
 * @since   1.0.0
 */

defined( 'ABSPATH' ) || exit;

define( 'SAMIAS_CLOSET_VERSION', '2.0.0' );
define( 'SAMIAS_CLOSET_DIR', get_template_directory() );
define( 'SAMIAS_CLOSET_URI', get_template_directory_uri() );

$samias_closet_includes = array(
	'/inc/security-helpers.php',
	'/inc/setup.php',
	'/inc/enqueue.php',
	'/inc/customizer.php',
	'/inc/woocommerce-hooks.php',
	'/inc/plugin-integrations.php',
	'/inc/rewards-architecture.php',
);

foreach ( $samias_closet_includes as $samias_closet_file ) {
	$filepath = SAMIAS_CLOSET_DIR . $samias_closet_file;
	if ( file_exists( $filepath ) ) {
		require_once $filepath;
	}
}
