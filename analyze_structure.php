<?php

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "============================================\n";
echo "项目权限结构分析\n";
echo "============================================\n\n";

// 1. 查询 grouproles
echo "1. 现有的 grouproles (角色定义):\n";
echo str_repeat("-", 80) . "\n";
$roles = DB::table('grouproles')->orderBy('id')->get();
foreach ($roles as $role) {
    echo "ID:{$role->id} [{$role->genre}] {$role->name} - {$role->zhname}\n";
}

// 2. 查询现有组织结构
echo "\n2. 现有的 organizations (组织结构):\n";
echo str_repeat("-", 80) . "\n";
$orgs = DB::table('organizations')->whereNull('fid')->get();
foreach ($orgs as $org) {
    echo "ID:{$org->id} {$org->name}\n";
}

// 3. 查询现有的 orgclientsystems
echo "\n3. 现有的 orgclientsystems (组织应用系统):\n";
echo str_repeat("-", 80) . "\n";
$systems = DB::table('orgclientsystems')->limit(5)->get();
foreach ($systems as $sys) {
    $name = $sys->name ?? $sys->clientsystemname ?? 'N/A';
    echo "ID:{$sys->id} orgid:{$sys->orgid} {$name}\n";
}

// 4. 查询你的用户信息
echo "\n4. 用户 26743 的信息:\n";
echo str_repeat("-", 80) . "\n";
$user = DB::table('users')->where('id', 26743)->first();
if ($user) {
    echo "ID: {$user->id}\n";
    echo "姓名: {$user->realname}\n";
    echo "tagid: {$user->tagid}\n";
    echo "tagenname: {$user->tagenname}\n";
    echo "tagzhname: {$user->tagzhname}\n";
}

// 5. 查询当前最大ID
echo "\n5. 当前数据库中的最大ID:\n";
echo str_repeat("-", 80) . "\n";
echo "groups 最大ID: " . DB::table('groups')->max('id') . "\n";
echo "groupusers 最大ID: " . DB::table('groupusers')->max('id') . "\n";
echo "categories 最大ID: " . DB::table('categories')->max('id') . "\n";
echo "users 最大ID: " . DB::table('users')->max('id') . "\n";

// 6. 查询 categories 表结构相关信息
echo "\n6. categories 表中课程相关字段说明:\n";
echo str_repeat("-", 80) . "\n";
$sample = DB::table('categories')->where('type', 'guided')->whereNull('fid')->first();
if ($sample) {
    echo "示例课程:\n";
    echo "  id: {$sample->id}\n";
    echo "  name: {$sample->name}\n";
    echo "  type: {$sample->type}\n";
    echo "  fid: " . ($sample->fid ?? 'NULL') . "\n";
    echo "  groupid: {$sample->groupid}\n";
    echo "  adminuid: {$sample->adminuid}\n";
    echo "  isenable: {$sample->isenable}\n";
    echo "  createtime: {$sample->createtime}\n";
    echo "  modifytime: {$sample->modifytime}\n";
}

echo "\n============================================\n";
echo "分析完成\n";
echo "============================================\n";
