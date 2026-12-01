<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="X-CSRF-TOKEN" content="{{ csrf_token() }}">
  <link rel="stylesheet" href="{{ asset('css/home.css') }}">
  <title>共享文档系统</title>

  <style>
    html,
    body,
    #home {
      width: 100%;
      height: 100%;
      margin: 0px;
      padding: 0px;
      overflow: hidden;
    }
  </style>
  <script>
    var globalArgs = {};
  </script>
</head>

<body>
  <div id="home"></div>
  <script src="{{ asset('js/home.js') }}"></script>
    <script src="{{ asset('js/debug-permissions.js') }}"></script>
    <script src="{{ asset('js/debug-permissions-simple.js') }}"></script>
</body></html>
