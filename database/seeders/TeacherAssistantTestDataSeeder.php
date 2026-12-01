<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TeacherAssistantTestDataSeeder extends Seeder
{
    private $currentTime;
    
    public function __construct()
    {
        $this->currentTime = time();
    }
    
    public function run()
    {
        $this->command->info('=== 开始创建教师助教测试数据 ===');
        
        // 禁用外键约束
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        
        $this->cleanTestData();
        $this->insertTestData();
        
        // 启用外键约束
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
        
        $this->command->info('=== 测试数据创建完成 ===');
    }
    
    private function cleanTestData()
    {
        $this->command->info('清理旧测试数据...');
        
        // 使用直接SQL确保彻底清理
        DB::statement("DELETE FROM artaudits WHERE articleid IN (SELECT id FROM articles WHERE title LIKE 'TEST_%')");
        DB::statement("DELETE FROM catarticles WHERE categoryid IN (SELECT id FROM categories WHERE name LIKE 'TEST_%')");
        DB::statement("DELETE FROM articles WHERE title LIKE 'TEST_%'");
        DB::statement("DELETE FROM categories WHERE name LIKE 'TEST_%'");
        DB::statement("DELETE FROM groupusers WHERE groupid IN (SELECT id FROM groups WHERE name LIKE 'TEST_%')");
        DB::statement("DELETE FROM groups WHERE name LIKE 'TEST_%'");
        
        $this->command->info('旧测试数据清理完成');
    }
    
    private function insertTestData()
    {
        // 1. 首先手动分配群组ID，避免自增问题
        $this->command->info('创建学生群组...');
        
        // 手动设置群组ID
        $javaStudentGroupId = 10001;
        $dbStudentGroupId = 10002;
        $webStudentGroupId = 10003;
        $javaAssistantGroupId = 10004;
        $dbAssistantGroupId = 10005;
        $webAssistantGroupId = 10006;

        // 插入学生群组
        DB::table('groups')->insert([
            [
                'id' => $javaStudentGroupId,
                'name' => 'TEST_Java课程学生',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 182,
            ],
            [
                'id' => $dbStudentGroupId,
                'name' => 'TEST_数据库课程学生',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 182,
            ],
            [
                'id' => $webStudentGroupId,
                'name' => 'TEST_Web课程学生',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 182,
            ]
        ]);

        $this->command->info("学生群组ID: Java={$javaStudentGroupId}, 数据库={$dbStudentGroupId}, Web={$webStudentGroupId}");

        // 2. 创建课程并关联群组
        $this->command->info('创建课程...');
        
        $javaCourseId = DB::table('categories')->insertGetId([
            'fid' => null,
            'name' => 'TEST_Java程序设计',
            'type' => 'guided',
            'adminuid' => 15750,
            'rank' => 1,
            'groupid' => $javaStudentGroupId,
            'isenable' => 'y',
            'plainclicks' => 0,
            'remark' => 'Java编程基础与面向对象程序设计',
            'creatoruuid' => 15750,
            'createtime' => $this->currentTime - 86400 * 30,
            'modifieruuid' => 15750,
            'modifytime' => $this->currentTime - 86400 * 7,
        ]);

        $dbCourseId = DB::table('categories')->insertGetId([
            'fid' => null,
            'name' => 'TEST_数据库系统',
            'type' => 'guided',
            'adminuid' => 15750,
            'rank' => 2,
            'groupid' => $dbStudentGroupId,
            'isenable' => 'y',
            'plainclicks' => 0,
            'remark' => '关系数据库原理与SQL语言',
            'creatoruuid' => 15750,
            'createtime' => $this->currentTime - 86400 * 28,
            'modifieruuid' => 15750,
            'modifytime' => $this->currentTime - 86400 * 6,
        ]);

        $webCourseId = DB::table('categories')->insertGetId([
            'fid' => null,
            'name' => 'TEST_Web开发技术',
            'type' => 'guided',
            'adminuid' => 15750,
            'rank' => 3,
            'groupid' => $webStudentGroupId,
            'isenable' => 'y',
            'plainclicks' => 0,
            'remark' => '前端开发与后端服务集成',
            'creatoruuid' => 15750,
            'createtime' => $this->currentTime - 86400 * 25,
            'modifieruuid' => 15750,
            'modifytime' => $this->currentTime - 86400 * 5,
        ]);

        $this->command->info("课程ID: Java={$javaCourseId}, 数据库={$dbCourseId}, Web={$webCourseId}");

        // 3. 清空所有群组用户关系，确保从干净状态开始
        DB::table('groupusers')->whereIn('groupid', [
            $javaStudentGroupId, $dbStudentGroupId, $webStudentGroupId,
            $javaAssistantGroupId, $dbAssistantGroupId, $webAssistantGroupId
        ])->delete();

        // 4. 严格按照分配方案添加学生
        $this->command->info('添加学生到群组...');
        
        // Java课程学生：5人
        $javaStudents = [20904, 20959, 21376, 21449, 24302];
        foreach ($javaStudents as $studentId) {
            DB::table('groupusers')->insert(['groupid' => $javaStudentGroupId, 'uid' => $studentId]);
        }
        $this->command->info("Java课程添加了 " . count($javaStudents) . " 名学生");

        // 数据库课程学生：5人  
        $dbStudents = [20904, 21376, 24302, 24323, 24329];
        foreach ($dbStudents as $studentId) {
            DB::table('groupusers')->insert(['groupid' => $dbStudentGroupId, 'uid' => $studentId]);
        }
        $this->command->info("数据库课程添加了 " . count($dbStudents) . " 名学生");

        // Web课程学生：5人
        $webStudents = [20959, 21449, 24323, 24343, 24359];
        foreach ($webStudents as $studentId) {
            DB::table('groupusers')->insert(['groupid' => $webStudentGroupId, 'uid' => $studentId]);
        }
        $this->command->info("Web课程添加了 " . count($webStudents) . " 名学生");

        // 5. 创建助教群组
        $this->command->info('创建助教群组...');
        
        DB::table('groups')->insert([
            [
                'id' => $javaAssistantGroupId,
                'name' => 'TEST_Java课程助教',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 174,
            ],
            [
                'id' => $dbAssistantGroupId,
                'name' => 'TEST_数据库课程助教',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 174,
            ],
            [
                'id' => $webAssistantGroupId,
                'name' => 'TEST_Web课程助教',
                'orgclientsystemid' => 15,
                'orgid' => 70,
                'adminuid' => 15750,
                'roleid' => 174,
            ]
        ]);

        // 金健和另一位助教添加到助教群组,不添加到学生群组
        // 金健 (uid: 15750) - 主助教 - 负责所有课程
        DB::table('groupusers')->insert(['groupid' => $javaAssistantGroupId, 'uid' => 15750]);
        DB::table('groupusers')->insert(['groupid' => $dbAssistantGroupId, 'uid' => 15750]);
        DB::table('groupusers')->insert(['groupid' => $webAssistantGroupId, 'uid' => 15750]);
        $this->command->info('金健已添加到所有助教群组');
        
        // 第二位助教 (uid: 26697) - 部分课程助教,部分课程学生
        // 作为Java课程助教
        DB::table('groupusers')->insert(['groupid' => $javaAssistantGroupId, 'uid' => 26697]);
        // 作为数据库课程助教
        DB::table('groupusers')->insert(['groupid' => $dbAssistantGroupId, 'uid' => 26697]);
        // 作为Web课程的学生
        DB::table('groupusers')->insert(['groupid' => $webStudentGroupId, 'uid' => 26697]);
        $this->command->info('用户26697已添加: Java和数据库课程为助教, Web课程为学生');

        // 6. 创建作业
        $this->command->info('创建作业...');
        $javaAssignments = $this->createAssignments($javaCourseId, $javaStudentGroupId, 'Java');
        $dbAssignments = $this->createAssignments($dbCourseId, $dbStudentGroupId, '数据库');
        $webAssignments = $this->createAssignments($webCourseId, $webStudentGroupId, 'Web');

        // 7. 创建作业提交
        $this->command->info('创建作业提交...');
        $this->createJavaSubmissions($javaAssignments[0], $javaAssignments[1]);
        $this->createDatabaseSubmissions($dbAssignments[0], $dbAssignments[1]);
        $this->createWebSubmissions($webAssignments[0], $webAssignments[1]);

        // 8. 添加批改记录
        $this->command->info('添加批改记录...');
        $this->createGradingRecords();

        // 9. 验证数据
        $this->verifyTestData();
    }

    private function createAssignments($courseId, $groupId, $courseName)
    {
        $assignment1Id = DB::table('categories')->insertGetId([
            'fid' => $courseId,
            'name' => "TEST_{$courseName}作业1",
            'type' => 'guided',
            'adminuid' => 15750,
            'rank' => 1,
            'groupid' => $groupId,
            'isenable' => 'y',
            'plainclicks' => 0,
            'remark' => "{$courseName}课程的第一个作业",
            'creatoruuid' => 15750,
            'createtime' => $this->currentTime - 86400 * 14,
            'modifieruuid' => 15750,
            'modifytime' => $this->currentTime - 86400 * 14,
        ]);

        $assignment2Id = DB::table('categories')->insertGetId([
            'fid' => $courseId,
            'name' => "TEST_{$courseName}作业2",
            'type' => 'guided',
            'adminuid' => 15750,
            'rank' => 2,
            'groupid' => $groupId,
            'isenable' => 'y',
            'plainclicks' => 0,
            'remark' => "{$courseName}课程的第二个作业",
            'creatoruuid' => 15750,
            'createtime' => $this->currentTime - 86400 * 7,
            'modifieruuid' => 15750,
            'modifytime' => $this->currentTime - 86400 * 7,
        ]);

        return [$assignment1Id, $assignment2Id];
    }

    private function createJavaSubmissions($assignment1Id, $assignment2Id)
    {
        // Java作业1提交（4/5人提交）
        $article1 = DB::table('articles')->insertGetId([
            'title' => "TEST_张劲杰_Java作业1",
            'content' => "public class Student { private String name; ... }",
            'adminuid' => 20904,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20904,
            'createtime' => $this->currentTime - 86400 * 10,
            'modifieruuid' => 20904,
            'modifytime' => $this->currentTime - 86400 * 10,
        ]);
        
        $article2 = DB::table('articles')->insertGetId([
            'title' => "TEST_童逸文_Java作业1",
            'content' => "使用继承实现动物类的层次结构...",
            'adminuid' => 20959,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20959,
            'createtime' => $this->currentTime - 86400 * 9,
            'modifieruuid' => 20959,
            'modifytime' => $this->currentTime - 86400 * 9,
        ]);
        
        $article3 = DB::table('articles')->insertGetId([
            'title' => "TEST_张楠_Java作业1",
            'content' => "封装示例：银行账户类...",
            'adminuid' => 21376,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 21376,
            'createtime' => $this->currentTime - 86400 * 8,
            'modifieruuid' => 21376,
            'modifytime' => $this->currentTime - 86400 * 8,
        ]);
        
        $article4 = DB::table('articles')->insertGetId([
            'title' => "TEST_吴臻愿_Java作业1",
            'content' => "多态性的应用实例...",
            'adminuid' => 21449,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 21449,
            'createtime' => $this->currentTime - 86400 * 7,
            'modifieruuid' => 21449,
            'modifytime' => $this->currentTime - 86400 * 7,
        ]);
        
        // 关联到Java作业1
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment1Id, 'articleid' => $article1, 'createtime' => $this->currentTime - 86400 * 10, 'rank' => 1],
            ['categoryid' => $assignment1Id, 'articleid' => $article2, 'createtime' => $this->currentTime - 86400 * 9, 'rank' => 2],
            ['categoryid' => $assignment1Id, 'articleid' => $article3, 'createtime' => $this->currentTime - 86400 * 8, 'rank' => 3],
            ['categoryid' => $assignment1Id, 'articleid' => $article4, 'createtime' => $this->currentTime - 86400 * 7, 'rank' => 4],
        ]);
        
        // Java作业2提交（3/5人提交）
        $article5 = DB::table('articles')->insertGetId([
            'title' => "TEST_张劲杰_Java作业2",
            'content' => "使用ArrayList管理学生列表...",
            'adminuid' => 20904,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20904,
            'createtime' => $this->currentTime - 86400 * 4,
            'modifieruuid' => 20904,
            'modifytime' => $this->currentTime - 86400 * 4,
        ]);
        
        $article6 = DB::table('articles')->insertGetId([
            'title' => "TEST_童逸文_Java作业2",
            'content' => "HashMap实现单词统计...",
            'adminuid' => 20959,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20959,
            'createtime' => $this->currentTime - 86400 * 3,
            'modifieruuid' => 20959,
            'modifytime' => $this->currentTime - 86400 * 3,
        ]);
        
        $article7 = DB::table('articles')->insertGetId([
            'title' => "TEST_梅金玲_Java作业2",
            'content' => "集合的排序和查找...",
            'adminuid' => 24302,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 24302,
            'createtime' => $this->currentTime - 86400 * 2,
            'modifieruuid' => 24302,
            'modifytime' => $this->currentTime - 86400 * 2,
        ]);
        
        // 关联到Java作业2
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment2Id, 'articleid' => $article5, 'createtime' => $this->currentTime - 86400 * 4, 'rank' => 1],
            ['categoryid' => $assignment2Id, 'articleid' => $article6, 'createtime' => $this->currentTime - 86400 * 3, 'rank' => 2],
            ['categoryid' => $assignment2Id, 'articleid' => $article7, 'createtime' => $this->currentTime - 86400 * 2, 'rank' => 3],
        ]);
    }

    private function createDatabaseSubmissions($assignment1Id, $assignment2Id)
    {
        // 数据库作业1提交（3/5人提交）
        $article1 = DB::table('articles')->insertGetId([
            'title' => "TEST_张劲杰_数据库作业1",
            'content' => "SELECT * FROM students WHERE grade > 90;",
            'adminuid' => 20904,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20904,
            'createtime' => $this->currentTime - 86400 * 11,
            'modifieruuid' => 20904,
            'modifytime' => $this->currentTime - 86400 * 11,
        ]);
        
        $article2 = DB::table('articles')->insertGetId([
            'title' => "TEST_张楠_数据库作业1",
            'content' => "多表连接查询示例...",
            'adminuid' => 21376,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 21376,
            'createtime' => $this->currentTime - 86400 * 10,
            'modifieruuid' => 21376,
            'modifytime' => $this->currentTime - 86400 * 10,
        ]);
        
        $article3 = DB::table('articles')->insertGetId([
            'title' => "TEST_梅金玲_数据库作业1",
            'content' => "使用子查询进行数据过滤...",
            'adminuid' => 24302,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 24302,
            'createtime' => $this->currentTime - 86400 * 9,
            'modifieruuid' => 24302,
            'modifytime' => $this->currentTime - 86400 * 9,
        ]);
        
        // 关联到数据库作业1
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment1Id, 'articleid' => $article1, 'createtime' => $this->currentTime - 86400 * 11, 'rank' => 1],
            ['categoryid' => $assignment1Id, 'articleid' => $article2, 'createtime' => $this->currentTime - 86400 * 10, 'rank' => 2],
            ['categoryid' => $assignment1Id, 'articleid' => $article3, 'createtime' => $this->currentTime - 86400 * 9, 'rank' => 3],
        ]);
        
        // 数据库作业2提交（2/5人提交）
        $article4 = DB::table('articles')->insertGetId([
            'title' => "TEST_张劲杰_数据库作业2",
            'content' => "学生选课系统ER图设计...",
            'adminuid' => 20904,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20904,
            'createtime' => $this->currentTime - 86400 * 5,
            'modifieruuid' => 20904,
            'modifytime' => $this->currentTime - 86400 * 5,
        ]);
        
        $article5 = DB::table('articles')->insertGetId([
            'title' => "TEST_王灿博_数据库作业2",
            'content' => "图书馆管理系统ER模型...",
            'adminuid' => 24323,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 24323,
            'createtime' => $this->currentTime - 86400 * 4,
            'modifieruuid' => 24323,
            'modifytime' => $this->currentTime - 86400 * 4,
        ]);
        
        // 关联到数据库作业2
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment2Id, 'articleid' => $article4, 'createtime' => $this->currentTime - 86400 * 5, 'rank' => 1],
            ['categoryid' => $assignment2Id, 'articleid' => $article5, 'createtime' => $this->currentTime - 86400 * 4, 'rank' => 2],
        ]);
    }

    private function createWebSubmissions($assignment1Id, $assignment2Id)
    {
        // Web作业1提交（3/5人提交）
        $article1 = DB::table('articles')->insertGetId([
            'title' => "TEST_童逸文_Web作业1",
            'content' => "<div class='container'>响应式布局...</div>",
            'adminuid' => 20959,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20959,
            'createtime' => $this->currentTime - 86400 * 8,
            'modifieruuid' => 20959,
            'modifytime' => $this->currentTime - 86400 * 8,
        ]);
        
        $article2 = DB::table('articles')->insertGetId([
            'title' => "TEST_吴臻愿_Web作业1",
            'content' => "CSS3动画效果实现...",
            'adminuid' => 21449,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 21449,
            'createtime' => $this->currentTime - 86400 * 7,
            'modifieruuid' => 21449,
            'modifytime' => $this->currentTime - 86400 * 7,
        ]);
        
        $article3 = DB::table('articles')->insertGetId([
            'title' => "TEST_王灿博_Web作业1",
            'content' => "网格布局设计...",
            'adminuid' => 24323,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 24323,
            'createtime' => $this->currentTime - 86400 * 6,
            'modifieruuid' => 24323,
            'modifytime' => $this->currentTime - 86400 * 6,
        ]);
        
        // 关联到Web作业1
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment1Id, 'articleid' => $article1, 'createtime' => $this->currentTime - 86400 * 8, 'rank' => 1],
            ['categoryid' => $assignment1Id, 'articleid' => $article2, 'createtime' => $this->currentTime - 86400 * 7, 'rank' => 2],
            ['categoryid' => $assignment1Id, 'articleid' => $article3, 'createtime' => $this->currentTime - 86400 * 6, 'rank' => 3],
        ]);
        
        // Web作业2提交（2/6人提交 - 增加了26697作为学生）
        $article4 = DB::table('articles')->insertGetId([
            'title' => "TEST_童逸文_Web作业2",
            'content' => "表单验证和Ajax请求...",
            'adminuid' => 20959,
            'status' => 'applied',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => null,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 20959,
            'createtime' => $this->currentTime - 86400 * 3,
            'modifieruuid' => 20959,
            'modifytime' => $this->currentTime - 86400 * 3,
        ]);
        
        // 🔧 新增: 26697作为Web课程学生的作业提交
        $article5 = DB::table('articles')->insertGetId([
            'title' => "TEST_26697用户_Web作业2",
            'content' => "实现Vue.js组件化开发和路由管理...",
            'adminuid' => 26697,
            'status' => 'confirmed',
            'islocked' => 'n',
            'ispublic' => 'y',
            'auditoruid' => 15750,
            'isdeleted' => 'n',
            'plainclicks' => 0,
            'creatoruuid' => 26697,
            'createtime' => $this->currentTime - 86400 * 2,
            'modifieruuid' => 26697,
            'modifytime' => $this->currentTime - 86400 * 2,
        ]);
        
        // 关联到Web作业2
        DB::table('catarticles')->insert([
            ['categoryid' => $assignment2Id, 'articleid' => $article4, 'createtime' => $this->currentTime - 86400 * 3, 'rank' => 1],
            ['categoryid' => $assignment2Id, 'articleid' => $article5, 'createtime' => $this->currentTime - 86400 * 2, 'rank' => 2],
        ]);
    }

    private function createGradingRecords()
    {
        // 添加批改记录
        $article = DB::table('articles')->where('title', 'TEST_童逸文_Java作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => '面向对象概念理解准确，代码规范，功能完整实现',
                'point' => 92,
                'creatoruuid' => 15750,
                'createtime' => $this->currentTime - 86400 * 8,
            ]);
        }
        
        $article = DB::table('articles')->where('title', 'TEST_张楠_Java作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => '封装性体现不足，请补充getter/setter方法，重新设计类结构',
                'point' => 75,
                'creatoruuid' => 15750,
                'createtime' => $this->currentTime - 86400 * 7,
            ]);
        }

        // 🔧 新增：为数据库作业1添加批改记录
        $article = DB::table('articles')->where('title', 'TEST_张劲杰_数据库作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => 'SQL查询语句正确，逻辑清晰',
                'point' => 88,
                'creatoruuid' => 15750,
                'createtime' => $this->currentTime - 86400 * 9,
            ]);
        }
    
        $article = DB::table('articles')->where('title', 'TEST_张楠_数据库作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => '多表连接使用恰当，结果准确',
                'point' => 85,
                'creatoruuid' => 15750,
                'createtime' => $this->currentTime - 86400 * 8,
            ]);
        }    

        // 🔧 新增：为Web作业1添加批改记录 - 由第二位助教(26697)批改
        $article = DB::table('articles')->where('title', 'TEST_童逸文_Web作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => '响应式布局设计合理，代码规范',
                'point' => 87,
                'creatoruuid' => 26697,
                'createtime' => $this->currentTime - 86400 * 7,
            ]);
        }

        // 🔧 新增：为Java作业2添加批改记录 - 由第二位助教(26697)批改
        $article = DB::table('articles')->where('title', 'TEST_童逸文_Java作业2')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => 'HashMap使用熟练，功能完整',
                'point' => 90,
                'creatoruuid' => 26697,
                'createtime' => $this->currentTime - 86400 * 2,
            ]);
        }
        
        // 🔧 新增：为Web作业1添加另一条批改记录 - 由第二位助教(26697)批改
        $article = DB::table('articles')->where('title', 'TEST_吴臻愿_Web作业1')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => 'CSS3动画效果实现流畅，创意不错',
                'point' => 83,
                'creatoruuid' => 26697,
                'createtime' => $this->currentTime - 86400 * 6,
            ]);
        }
        
        // 🔧 新增：为26697作为学生提交的Web作业2添加批改记录 - 由金健(15750)批改
        $article = DB::table('articles')->where('title', 'TEST_26697用户_Web作业2')->first();
        if ($article) {
            DB::table('artaudits')->insert([
                'articleid' => $article->id,
                'status' => 'confirmed',
                'content' => 'Vue组件设计合理，路由配置正确，代码质量高',
                'point' => 95,
                'creatoruuid' => 15750,
                'createtime' => $this->currentTime - 86400 * 1,
            ]);
        }

    }

    private function verifyTestData()
    {
        $this->command->info('开始验证测试数据...');
        
        // 验证每个群组的学生数量
        $groups = DB::table('groups')->where('name', 'LIKE', 'TEST_%')->get();
        
        foreach ($groups as $group) {
            $studentCount = DB::table('groupusers')->where('groupid', $group->id)->count();
            $studentNames = DB::table('groupusers')
                ->join('users', 'groupusers.uid', '=', 'users.id')
                ->where('groupusers.groupid', $group->id)
                ->pluck('users.realname')
                ->toArray();
                
            $this->command->info("{$group->name} (ID:{$group->id}) - 人数: {$studentCount}, 成员: " . implode(', ', $studentNames));
        }
        
        $this->command->info('数据验证完成');
    }
}