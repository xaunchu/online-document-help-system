<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="X-CSRF-TOKEN" content="{{ csrf_token() }}">
  <link rel="stylesheet" href="{{ asset('css/welcome.css') }}">
  <title>welcome!</title>

  <style>
    html,
    body,
    #welcome {
      width: 100%;
      height: 100%;
      margin: 0px;
      padding: 0px;
      overflow: hidden;
    }
  </style>
</head>

<body>
  <div id="welcome"></div>
  <script src="{{ asset('js/welcome.js') }}"></script>
</body>

</html>
