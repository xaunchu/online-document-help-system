<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="X-CSRF-TOKEN" content="{{csrf_token()}}">
    <title>在线文档帮助系统</title>

    <!-- Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">

    <!-- Styles -->
    <style>
        html,
        body {
            width: 100%;
            height: 100%;
            margin: 0px;
            padding: 0px;
            overflow: hidden;
        }
    </style>
    <script>
        // function getQueryVariable(variable)
        // {
        //     if(window.location.pathname == "/view"){
        //         var query = window.location.search.substring(1);
        //         var vars = query.split("&");
        //         for (var i=0;i<vars.length;i++) {
        //             var pair = vars[i].split("=");
        //             if(pair[0] == variable){
        //                 return pair[1];
        //             }
        //         }
        //         return false;
        //     }else return false;
        // }
        // function show(articleid=false, keywords=false){
        //     if(articleid != false || keywords != false){
        //         console.log(articleid)
        //         // viewOfArticle(14)
        //     }
        // }
        // var articleid = getQueryVariable("articleid")
        // var keywords = getQueryVariable("keywords")
        // show(articleid, keywords)
    </script>
</head>
    <body>
        <div id="app"></div>
        <script src="{{ asset('js/app.js') }}"></script>
    </body>
</html>
