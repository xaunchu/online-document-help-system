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
// mix.js('resources/js/app.js', 'public/js')
//     .postCss('resources/css/app.css', 'public/css', [
//         //
//     ])
//     .vue();
mix.js('resources/js/misc.js', 'public/js')
    .postCss('resources/css/misc.css', 'public/css', [
        //
    ])
    .vue();

mix.js('resources/js/article.js', 'public/js')
    .postCss('resources/css/article.css', 'public/css', [
        //
    ])
    .vue();
mix.js('resources/js/contributors.js', 'public/js')
    .postCss('resources/css/contributors.css', 'public/css', [
        //
    ])
    .vue();

mix.js('resources/js/welcome.js', 'public/js')
    .postCss('resources/css/welcome.css', 'public/css', [
        //
    ])
    .vue();
