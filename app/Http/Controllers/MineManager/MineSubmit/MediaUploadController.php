<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;
use Carbon\Carbon;

class MediaUploadController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '上传文件');
    }
    /**
     * “我”可能以1种角色上传文件：
     * 1. 用户。
     *  提交文章时添加图片文件。
     *
     * @param createtime 创建时间
     *  和文章同一创建时间，以得到文件路径
     * @param articleid 文章编号
     *  图片所在的文章编号，且必须是“我”的文章
     * @param file 文件
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $time = $req->createtime;
            $articleid = $req->articleid;
            $files = $req->file('simplevault');
            if(!is_array($files)){
                $files = [$files];
            }
            foreach($files as $file){
                $name = $file->getClientOriginalName();
                //$size = $file->getSize();
                $extension = $file->extension();
                $article = Article::find($articleid);
                //$article->filesize += $size;
                $article->save();
                $tmp_name = $file->getPathname();

                $createtime = Carbon::createFromTimestamp($time);
                $year = $createtime->year;
                $month = $createtime->month;
                $day = $createtime->day;
                $id = $articleid;
                $name_md5 = $id . "_" . md5($name) . "." . $extension;
                // 最终文件存放位置
                // $dir = Storage::path("public/media/".$year."/".$month."/".$dat."/".$id."/");
                // 临时文件存放位置
                $dir = Storage::path("public/media/".$year."/".$month."/".$day."/".$id."/");
                // 如果没有 $dir 目录，需要创建它，$dir 目录权限为 777
                if (!file_exists($dir)){
                    mkdir($dir, 0777, true);
                }
                // 判断当期目录下的 $dir 目录是否存在该文件
                if (file_exists($name_md5))
                {
                    // $name 文件已经存在。;
                }
                else
                {
                    // 文件存储在: $dir.$name
                    move_uploaded_file($tmp_name, $dir.$name_md5);
                }
            }
            $success = true;
        }catch(Exception $e){
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '文件上传成功！',
                'success',
                [],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文件上传失败、文章提交失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // articleid.controllable
        if ($res = $this->validate_articleid_controllable($req)) {
            return $res;
        }
        // createtime.available
        if ($res = $this->validate_createtime_available($req)) {
            return $res;
        }
        // file.available
        if ($res = $this->validate_file_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    public function test(Request $req)
    {
        try{
            $time = $req->createtime;
            $articleid = $req->articleid;
            $files = $req->file('simplevault');
            if(!is_array($files)){
                $files = [$files];
            }
            foreach($files as $file){
                $name = $file->getClientOriginalName();
                //$size = $file->getSize();
                $article = Article::find($articleid);
                //$article->filesize += $size;
                $article->save();
                $tmp_name = $file->getPathname();

                $createtime = Carbon::createFromTimestamp($time);
                $year = $createtime->year;
                $month = $createtime->month;
                $id = $articleid;
                // 最终文件存放位置
                $dir = Storage::path("public/media/".$year."/".$month."/".$id."/");
                // 临时文件存放位置
                // 如果没有 $dir 目录，需要创建它，$dir 目录权限为 777
                if (!file_exists($dir)){
                    mkdir($dir, 0777, true);
                }
                // 判断当期目录下的 $dir 目录是否存在该文件
                if (file_exists($name)){
                    // $name 文件已经存在。;
                }
                else{
                    // 文件存储在: $dir.$name
                    move_uploaded_file($tmp_name, $dir.$name);
                }
            }
            $success = true;
        }catch(Exception $e){
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '文件上传成功！',
                'success',
                [],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文件上传失败、文章提交失败！',
                'warning',
                [],
                []
            );
        }
    }
}
