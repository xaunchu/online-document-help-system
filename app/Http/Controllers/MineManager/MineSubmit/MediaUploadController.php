<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Attachment;
use Exception;
use Illuminate\Support\Facades\Storage;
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
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        try {
            $files = $req->file('simplevault');
            if (!is_array($files)) {
                $files = [$files];
            }
            foreach ($files as $file) {
                $attachment = new Attachment();
                $attachment->articleid = $req->articleid;
                $attachment->name = $file->getClientOriginalName();
                $attachment->ext = 'jpg';
                $time = time();
                $articleid = $req->articleid;

                //$size = $file->getSize();
                $extension = $file->extension();
                //$article->filesize += $size;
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
                $dir = Storage::path("public/media/" . $year . "/" . $month . "/" . $day . "/" . $id . "/");
                // 如果没有 $dir 目录，需要创建它，$dir 目录权限为 777
                if (!file_exists($dir)) {
                    mkdir($dir, 0777, true);
                }
                // 判断当期目录下的 $dir 目录是否存在该文件
                if (file_exists($name_md5)) {
                    // $name 文件已经存在。;
                } else {
                    // 文件存储在: $dir.$name
                    move_uploaded_file($tmp_name, $dir . $name_md5);
                }
            }
            $success = true;
        } catch (Exception $e) {
            $success = false;
            echo ($e);
        }

        if ($success) {
            return $this->respond_success(200, '文件上传成功！')();
        } else {
            return $this->respond_error(201, '文件上传失败、文章提交失败！')();
        }
    }

    private function action_validate(Request $req)
    {
        // articleid

        // file.available

        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
