<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo \"检查用户26743的群组成员关系:\n\";
$groups = DB::table('groupusers')->where('uid', 26743)->get();
foreach ($groups as $g) {
    echo \"  groupid: {$g->groupid}, uid: {$g->uid}\n\";
}
echo \"总数: \" . $groups->count() . \"\n\n\";

echo \"检查用户26743能看到的课程:\n\";
$courses = DB::table('categories as c')
    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', 26743)
    ->where('c.type', 'guided')
    ->whereNull('c.fid')
    ->where('c.isenable', 'y')
    ->where('gr.name', 'guided')
    ->select('c.id', 'c.name', 'gr.zhname')
    ->get();
foreach ($courses as $c) {
    echo \"  [{$c->id}] {$c->name} ({$c->zhname})\n\";
}
echo \"总数: \" . $courses->count() . \"\n\";
