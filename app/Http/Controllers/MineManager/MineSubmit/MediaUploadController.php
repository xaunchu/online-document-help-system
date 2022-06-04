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
            $file = $req->file('simplevault');
            $allowedMimeTypes = array("image/jpeg", "image/png", "image/gif", "image/svg-xml", "video/mp4", "video/x-msvideo", "video/quicktime");
            $name = $file->getClientOriginalName();
            $size = $file->getSize();
            $article = Article::find($articleid);
            $article->filesize += $size;
            $article->save();
            $mime_type = $file->getMimeType();
            $extension = $file->extension();
            $errors = $file->getError();
            $tmp_name = $file->getPathname();

            if (in_array($mime_type, $allowedMimeTypes))
            {
                if ($errors > 0)
                {
                    echo("错误：". $errors);
                }
                else
                {
                    $time_list = explode("-",$time);
                    $year = $time_list[0];
                    $month = $time_list[1];
                    $id = $articleid;
                    // 文件存放位置
                    $dir = Storage::path("public".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$id.DIRECTORY_SEPARATOR);
                    // 如果没有 $dir 目录，需要创建它，$dir 目录权限为 777
                    if (!file_exists($dir)){
                        mkdir($dir, 0777, true);
                    }
                    // 判断当期目录下的 $dir 目录是否存在该文件
                    if (file_exists($name))
                    {
                        echo($name . " 文件已经存在。 ");
                    }
                    else
                    {
                        move_uploaded_file($tmp_name, $dir.$name);
                        echo("文件存储在: " . $dir.$name);
                    }
                }
            }
            else
            {
                echo "非法的文件格式";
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
}
