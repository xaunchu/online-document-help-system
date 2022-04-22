<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\User;
use App\Models\Article;
use Barryvdh\Debugbar\Facades\Debugbar as DebugBar;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\FileBag;

class MediaController extends Controller
{
    public function uploadMedia(Request $request){
        $time = $request->createtime;
        $articleid = $request->articleid;
        $file = $request->file('simplevault');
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
        // $time = $article->createtime;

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
                    // $success = Storage::makeDirectory($dir);   // 为什么这个不行?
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
        return $request;
    }
}
