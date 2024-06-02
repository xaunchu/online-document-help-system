<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="X-CSRF-TOKEN" content="{{csrf_token()}}">
  <link rel="stylesheet" href="{{asset('css/aboutus.css')}}">
  <title>在线文档帮助系统</title>

  <style>
    html,
    body {
      min-width: 700px;
      width: 100%;
      height: 100%;
      margin: 0px;
      padding: 0px;
      overflow-y: hidden;
      overflow-x: scroll;
    }
  </style>
  <script>
    window.addEventListener('resize', function() {
      console.log('Window width: ' + window.innerWidth);
      console.log('Window height: ' + window.innerHeight);
    });
  </script>
</head>

<body>
  <div id="aboutus"></div>
  <script src="{{ asset('js/aboutus.js') }}"></script>
</body>

</html>