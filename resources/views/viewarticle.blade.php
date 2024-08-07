<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="X-CSRF-TOKEN" content="{{csrf_token()}}">
    <link rel="stylesheet" href="{{ asset('css/viewarticle.css') }}">
    <title>在线文档帮助系统</title>
    <style>
        html,
        body,
        #article {
            width: 100%;
            height: auto;
            margin: 0px;
            padding: 0px;
        }
    </style>
    <script>
        var articleid = "{{ $id }}";
    </script>
</head>

<body>
    <div id="viewarticle"></div>
    <script src="{{ asset('js/viewarticle.js') }}"></script>
</body>

</html>