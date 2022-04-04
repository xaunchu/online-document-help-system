<?php

namespace App\Http\Controllers;

use App\Models\Groupuser;
use App\Models\Article;
use App\Models\Category;
use App\Models\User;
use Exception;
use Barryvdh\Debugbar\Facades\Debugbar;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

function findsubCategories(int $categoryid, bool $includeself=true){
    $subcategories = new Collection();
    if($includeself){
        $subcategories->push($categoryid);
    }
    $subids = DB::table('categories', 'cat')
    ->Where('cat.fid', $categoryid)
    ->pluck('id');
    foreach($subids as $subid){
        if($subid!=null){
            findsubCategories($subid);
            $subcategories->push($subid);
        }
    }
    return $subcategories;
}
class ArticleController extends Controller
{
    public function article(Request $request)
    {
        try{
            $articleid = $request->articleid; 
            $article = Article::find($articleid);
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
            $content = $article->content;
            $createtime = $article->createtime;
            $modifytime = $article->modifytime;
            $category = $article->category->where("type", "category")->first()['name'];
            // 获取图片路径
            $time = $article->createtime;
            $time_list = explode("-",$time);
            $year = $time_list[0];
            $month = $time_list[1];
            $media_path = env('APP_URL').DIRECTORY_SEPARATOR."storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid.DIRECTORY_SEPARATOR;
            $media_path = str_replace('\\', '/', $media_path);
            $content = str_replace('{MEDIALABEL}', $media_path, $content);
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '获取文章成功！': '文章获取失败',
            'errs' => [],
            'data' => $success? [
                'id' => $articleid,
                'author' => $author,
                "media_path" => $media_path,
                'content' => $content,
                'category' => $category,
                'createtime' => $createtime,
                'modifytime' => $modifytime,
            ]: []
        ]);
    }

    public function articles(Request $request)
    {
        $records = DB::table('articles', 'art')
            ->leftJoin('catarticles as ca', 'art.id', '=', 'ca.articleid')
            ->leftJoin('categories as cat', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('users as u', 'art.creatoruuid', '=', 'u.uuid')
            ->where('art.isdeleted', '=', 'n')
            ->whereNotIn('cat.type', ['album']);

        $records = $records
            ->select([
                'art.id as id',
                'art.title as title',
                'u.realname as author',
                'art.createtime as createtime',
                'art.modifytime as modifytime',
                'cat.type as type',
                'cat.name as category',
            ])
            ->orderByDesc("id")
            ->get()
            ->unique();
        
        $articles = array();

        foreach ($records as $key => $value) {
            array_push($articles, $value);
        }
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridArticles(Request $request)
    {
        // 先不验证
        // $res = $this->datagridArticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        if (!$request->has('keywords')) {
            return response([
                'msgid' => 101,
                'msg' => '未传入关键字参数！',
                'errs' => [],
                'data' => [],
            ]);
        }
        // >=200
        $categoryid = $request->categoryid;
        $categoryids = findsubCategories($categoryid);

        // $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        // $keywords = explode(" ", $keywords);
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.id')
            ->leftJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('art.deleted', '=', 'n')
            ->whereIn('cat.id', $categoryids)
            ->whereNotNull('art.title');
        // 将空格分隔的关键字逐个以“与”的方式加入条件
        // foreach ($keywords as $keyword) {
        //     $keyword = trim($keyword);
        //     if ($keyword) {
        //         $records = $records->where(function ($query) use ($keyword) {
        //             $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('art.title', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
        //         });
        //     }
        // }
        $records = $records
            ->select([
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('art.title','desc')
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            // 'msg' => $records->count(),
            'msg' => $categoryids->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }

    public function datagridMyarticles(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.articleid')
            ->leftJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('cat.type', '=', 'category')
            ->where('art.isdeleted', '=', 'n')
            ->whereIn('art.creatoruuid', $uids)
            ->whereNotNull('art.title');
        $records = $records
            ->select([
                'art.id as id',
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'cat.type as type',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('art.modifytime','desc')
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }

    public function articleSubmit(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $content = $request->content;
        $lines = explode("\n", $content);
        $title = $lines[0];
        if(strlen($title)>30){
            $title = substr($title, 0, 30);
        }
        foreach($lines as $line) {
            $matches = [];
            $ptn_title = '/^#\s([^$]+)$/';
            if(preg_match($ptn_title, $line, $matches)){
                $title = $matches[1];
                break;
            }
        }
        $article = new Article();
        $article->title = $title;
        $article->content = $content;
        $article->filesize = strlen($content);
        $article->creatoruuid = Auth::user()->uuid;
        $article->createtime = time();
        $article->modifieruuid = Auth::user()->uuid;
        $article->modifytime = time();
        $success = $article->save();
        
        $categoryname = $request->category;
        $categoryid = Category::whereName($categoryname)->value("id");
        if($categoryid != null){
            Article::find($article->id)->category()->attach($categoryid, ['createtime' => $article->modifytime, 'rank' => 0]);
        }
        else{
            $category = new Category();
            $category->name = ucfirst(strtolower($categoryname));
            $category->adminuuid = 15750;
            $category->isofficial = 'y';
            $category->type = "category";
            $category->rank = "1";
            $category->remark = $categoryname;
            $category->creatoruuid = Auth::user()->uuid;
            $category->createtime = time();
            $category->modifieruuid = Auth::user()->uuid;
            $category->modifytime = time();
            $successCategory = $category->save();
            $success = $success & $successCategory;
            Article::find($article->id)->category()->attach($category->id, ['createtime' => $category->modifytime, 'rank' => 0]);
        }
        return response([
            'path' => "path",
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章提交成功！': "文章提交失败！",
            'errs' => [],
            'data' => $success ? [
                'article' => [
                    'id' => $article->id,
                    'title' => $article->title,
                    'content' => $article->content,
                    'filesize' => $article->filesize,
                    'creatoruuid' => $article->creatoruuid,
                    'createtime' => $article->createtime,
                    'modifieruuid' => $article->modifieruuid,
                    'modifytime' => $article->modifytime,
                ],
            ] : [],
        ]);
    }

    public function articlesDelete(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $articleids = $request->articleids;
        try{
            foreach($articleids as $articleid){
                $article = Article::find($articleid);
                $article->isdeleted = 'y';
                $article->save();
                $article->category()->detach();
            }
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章删除成功！': "文章删除失败！",
            'errs' => [],
            'data' => [],
        ]);
    }

    public function saveFiles(Request $request) {
        $files = $request->file('');
        foreach($files as $file){
            $data['font_id'] = $request->id;
            $data['fileName'] = $request->get('fileName');
            // 保存字体文件
            if ($request->isMethod('post')) {
                        // 获取文件
                $file = $request->file('file');
                //获取文件的扩展名
                $name = $file->getClientOriginalExtension();
                //获取文件的绝对路径
                $path = $file->getRealPath();
                //定义新的文件名
                $filename=date('Y-m-d-h-i-s').'.'.$name;
                Storage::disk('public')->put($filename, file_get_contents($path));
                $data['file'] = $filename;
            }
        }
        return response()->json($data);
    }
}