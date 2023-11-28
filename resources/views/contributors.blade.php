<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="X-CSRF-TOKEN" content="{{csrf_token()}}">
    <title>在线文档帮助系统</title>
    <!-- Styles -->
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
        var globalClientsystemname = "{{ $clientsystemname }}";
    </script>
</head>

<body>
    <div id="contributors"></div>
    <script src="{{ asset('js/contributors.js') }}"></script>
</body>

</html>