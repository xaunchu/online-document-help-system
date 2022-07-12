<?php

namespace App\Http\Controllers\CommonManager;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Database\Eloquent\Collection;
use Exception;
use SebastianBergmann\Type\TypeName;
use App\Models\User;
use App\Models\Article;
use App\Models\Artcomment;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;

class ModuleCommonManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(0, '公用');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }

    /********** articleid 文章编号 **********/
    /** articleid.available[1-6]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 文章存在
     * 5. 文章未被删除
     * 6. 文章作者存在
     */
    protected function validate_articleid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('articleid')) {
            return $this->respond_arghas(1, '文章编号');
        }
        $rules = [
            'articleid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $articleid, $fail) {
                    // 4. 文章存在
                    $article = Article::find($articleid);
                    if (is_null($article)) {
                        $fail('4|文章不存在！');
                        return;
                    }
                    // 5. 文章未被删除
                    $article = Article::find($articleid);
                    if ($article->isdeleted == 'y') {
                        $fail('5|文章已被删除！');
                        return;
                    }
                    // 6. 文章作者存在
                    if (!User::where('uuid', $article->creatoruuid)->exists()) {
                        $fail('6|文章作者不存在！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'articleid.required' => '2|参数（:attribute）不能为空！',
            'articleid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'articleid' => '文章编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** articleid.controllable 可控制[31]
     *
     * 31: 我需要是文章作者
     */
    protected function validate_articleid_controllable(Request $req)
    {
        $rules = [
            'articleid' => [
                'bail',
                function ($attribute, $articleid, $fail) {
                    $article = Article::find($articleid);
                    if ($article->creatoruuid == Auth::User()->uuid) {
                        // 自己的
                    } else {
                        $fail('31|普通私有文章，而您不是其作者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'articleid' => '文章编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** commentid 评论编号 **********/
    /** commentid.available[1-6]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 评论存在
     * 5. 评论创建者存在
     */
    protected function validate_commentid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('commentid')) {
            return $this->respond_arghas(1, '评论编号');
        }
        $rules = [
            'commentid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $commentid, $fail) {
                    // 4. 评论存在
                    $comment = Artcomment::find($commentid);
                    if (is_null($comment)) {
                        $fail('4|评论不存在！');
                        return;
                    }
                    // 5. 评论创建者存在
                    if (!User::where('uuid', $comment->createuuid)->exists()) {
                        $fail('5|评论创建者不存在！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'commentid.required' => '2|参数（:attribute）不能为空！',
            'commentid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'commentid' => '评论编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** commentid.controllable 可控制[31]
     *
     * 31: 我需要是评论创建者
     */
    protected function validate_commentid_controllable(Request $req)
    {
        $rules = [
            'commentid' => [
                'bail',
                function ($attribute, $commentid, $fail) {
                    $comment = Artcomment::find($commentid);
                    if ($comment->creatoruuid == Auth::User()->uuid) {
                        // 自己的
                    } else {
                        $fail('31|普通私有评论，而您不是其作者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'commentid' => '评论编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** content 评论内容 **********/
    /** content.available[1-3]
     *
     * 1. 必须
     * 2. 非空
     * 3. 字符串
     */
    protected function validate_content_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('content')) {
            return $this->respond_arghas(1, '内容');
        }
        $rules = [
            'content' => [
                // 2. 非空
                'required',
                function ($attribute, $content, $fail) {
                    if(!is_string($content)){
                        $fail('3|内容必须是字符串');
                    }
                },
            ],
        ];
        $messages = [
            'content.required' => '2|参数（:attribute）不能为空！',
        ];
        $attributes = [
            'content' => '内容',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
}
