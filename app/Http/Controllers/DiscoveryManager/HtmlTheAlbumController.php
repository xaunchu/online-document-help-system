<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Category;
use App\Models\Article;
use Illuminate\Http\Request;

class HtmlTheAlbumController extends ModuleDiscoveryManagerController
{
    /**
     * Class constructor.
     */
    public function __construct()
    {
        parent::__construct(109, '文集内容');
    }
    /**
     * 获取要查看的文集信息
     *
     * @param Integer $albumid 文集编号
     * @return Mix 结果。返回字段包括：
     *      1. album.name
     *      2. album.title
     *      3. album.articles
     *      4  album.content
     *      5. album.creatoruuid
     *      6. album.creatorrealname
     *      7. album.createtime
     *      8. likes - 点赞数
     *      9. cites - 引用数
     *      10. comments - 评论数
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }
        // >=200
        $album = Category::find($req->albumid);
        $articles = $album->articles;
        $content = "";
        $articlecreatorrealname = array();
        foreach($articles as $value) {
            $articlecreatorrealname[] = $value->creators()->first()->realname;
        }
        return $this->respond_process(
            200,
            '获取文集信息成功！',
            'success',
            [
                'id' => $album->id,
                'name' => $album->name,
                'articles' => $album->articles,
                'content' => $content,
                'creatoruuid' => $album->creatoruuid,
                'albumcreatorrealname' => $album->creators()->first()->realname,
                'articlecreatorrealname' => $articlecreatorrealname,
                'createtime' => $album->createtime,
                //'likes' => $album->likes()->count(),
                //'cites' => $album->categories()->where('type','album')->count(),
                //'comments' => $album->comments()->count(),
            ]
        );
    }
    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
