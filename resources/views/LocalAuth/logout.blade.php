{{--
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 --}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <script>
    localStorage.removeItem("accesstoken");
    window.location = `{{ $slogouturl }}?homeurl={{ $homeurl }}`;
  </script>
</head>

</html>
