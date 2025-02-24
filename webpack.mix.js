const mix = require('laravel-mix');

mix
  .js('resources/js/viewarticle.js', 'public/js')
  .postCss('resources/css/viewarticle.css', 'public/css', [])
  .js('resources/js/contributors.js', 'public/js')
  .postCss('resources/css/contributors.css', 'public/css', [])
  .js('resources/js/welcome.js', 'public/js')
  .postCss('resources/css/welcome.css', 'public/css', [])
  .js('resources/js/home.js', 'public/js')
  .postCss('resources/css/home.css', 'public/css', []).vue();
