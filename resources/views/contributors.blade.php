<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="X-CSRF-TOKEN" content="{{ csrf_token() }}">
  <title>在线文档帮助系统</title>
  <!-- Styles -->
  <style>
    html,
    body,
    #contributors {
      width: 100%;
      height: 100%;
      margin: 0px;
      padding: 0px;
    }

    #contributors {
      overflow: auto;
    }
  </style>
  <script>
    var globalArgs = {};
    globalArgs.device = "{{ $device }}";
    if (globalArgs.device == "desktop" && window.innerWidth < 768) globalArgs.device = "phone";

    @if (
        $clientsystemname &&
            collect([
                'xauth',
                'org',
                'supervise',
                'seatmgr',
                'alumni',
                'brbs',
                'brrmgr',
                'crowdsensor',
                'docs',
                'dpmgr',
                'keybox',
                'olquiz',
                'pggantt',
                'rackmgr',
                'resmgr',
                'rollcall',
                'kpimgr',
                'marking',
                'inspec',
                'map',
                'algodemo',
                'automeet',
                'volunteer',
                'aidlink',
            ])->contains($clientsystemname))
      globalArgs.clientsystemname = "{{ $clientsystemname }}";
    @else
      globalArgs.clientsystemname = "docs";
    @endif
  </script>
</head>

<body>
  <div id="contributors"></div>
  <script src="{{ asset('js/contributors.js') }}"></script>
</body>

</html>
