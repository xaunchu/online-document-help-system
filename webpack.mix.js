const mix = require('laravel-mix');

/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your Laravel applications. By default, we are compiling the CSS
 | file for the application as well as bundling up all the JS files.
 |
 */
mix.js('resources/js/viewarticle.js', 'public/js')
  .postCss('resources/css/viewarticle.css', 'public/css', [
    //
  ]).vue();

mix.js('resources/js/welcome.js', 'public/js')
  .postCss('resources/css/welcome.css', 'public/css', [
    //
  ]).vue();
mix.js('resources/js/home.js', 'public/js')
  .postCss('resources/css/home.css', 'public/css', [
    //
  ]).vue();
