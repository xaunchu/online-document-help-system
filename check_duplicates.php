<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "检查用户26743在群组200和202中的记录:\n\n";

$records = DB::table('groupusers')
    ->where('uid', 26743)
    ->whereIn('groupid', [200, 202])
    ->get();

foreach ($records as $r) {
    echo "ID: {$r->id}, groupid: {$r->groupid}, uid: {$r->uid}\n";
}

echo "\n总计: {$records->count()} 条记录\n";

if ($records->count() > 2) {
    echo "\n⚠️ 发现重复记录!\n";
    echo "应该清理重复的记录,每个群组只保留一条。\n";
}
