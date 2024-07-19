<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="X-CSRF-TOKEN" content="{{csrf_token()}}">
    <link rel="stylesheet" href="{{asset('css/app.css')}}">
    <title>welcome!</title>

    <style>

    </style>
</head>

<body>
    <div id="welcome"></div>
    <script src="{{ asset('js/welcome.js') }}"></script>
</body>

</html>