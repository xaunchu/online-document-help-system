<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="X-CSRF-TOKEN" content="{{ csrf_token() }}">
  <link rel="stylesheet" href="{{ asset('css/misc.css') }}">
  <title>在线文档帮助系统</title>

  <style>
    html,
    body,
    #misc {
      min-width: 700px;
      width: 100%;
      height: 100%;
      margin: 0px;
      padding: 0px;
    }

    #misc {
      overflow-y: hidden;
      overflow-x: scroll;
    }
  </style>
  <script>
    var globalArgs = {};
    globalArgs.device = "{{ $device }}";
    if (globalArgs.device == "desktop" && window.innerWidth < 768) globalArgs.device = "phone";
  </script>
</head>

<body>
  <div id="misc"></div>
  <script src="{{ asset('js/misc.js') }}"></script>
</body>

</html>
