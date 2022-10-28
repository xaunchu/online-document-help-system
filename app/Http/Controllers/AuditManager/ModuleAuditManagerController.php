<?php

// namespace App\Http\Controllers\AuditManager;

// use App\Http\Controllers\ModuleController;
// use Illuminate\Http\Request;
// use Illuminate\Support\Facades\DB;
// use Illuminate\Support\Facades\Auth;
// use Illuminate\Support\Facades\Storage;
// use Illuminate\Support\Facades\Validator;
// use Illuminate\Database\Eloquent\Collection;
// use Exception;
// use SebastianBergmann\Type\TypeName;
// use App\Models\User;
// use App\Models\Article;

// class ModuleAuditManagerController extends ModuleController
// {
//     //
//     public function __construct(int $operationid, string $operationname)
//     {
//         parent::__construct(3, '审核');
//         $this->operationid = $operationid;
//         $this->operationname = $operationname;
//     }

//     /********** articleid 文章编号 **********/
//     /** articleid.available[1-6]
//      *
//      * 1. 必须
//      * 2. 非空
//      * 3. 整数
//      * 4. 文章存在
//      * 5. 文章未被删除
//      * 6. 文章作者存在
//      */
//     protected function validate_articleid_available(Request $req)
//     {
//         // 1. 必须
//         if (!$req->has('articleid')) {
//             return $this->respond_arghas(1, '文章编号');
//         }
//         $rules = [
//             'articleid' => [
//                 // 2. 非空
//                 'required',
//                 // 3. 整数
//                 'integer',
//                 function ($attribute, $articleid, $fail) {
//                     // 4. 文章存在
//                     $article = Article::find($articleid);
//                     if (is_null($article)) {
//                         $fail('4|文章不存在！');
//                         return;
//                     }
//                     // 5. 文章未被删除
//                     if ($article->isdeleted == 'y') {
//                         $fail('5|文章已被删除！');
//                         return;
//                     }
//                     // 6. 文章作者存在
//                     if (!User::where('uuid', $article->creatoruuid)->exists()) {
//                         $fail('6|文章作者不存在！');
//                         return;
//                     }
//                 },
//             ],
//         ];
//         $messages = [
//             'articleid.required' => '2|参数（:attribute）不能为空！',
//             'articleid.integer' => '3|参数（:attribute）必须是整数！',
//         ];
//         $attributes = [
//             'articleid' => '文章编号',
//         ];
//         $validator = Validator::make($req->all(), $rules, $messages, $attributes);
//         if ($validator->fails()) {
//             return $this->respond_validate($validator->errors());
//         }

//         // 通过验证
//         return false;
//     }

//     protected function validate_criteria_available(Request $req, $paraname = 'criteria')
//     {
        
//     }
// }




namespace App\Http\Controllers\AuditManager;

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
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;

class ModuleAuditManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(1, '审核');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }

    /********** criteria 排序标准 **********/
    /** criteria.available[1-5]
     *
     * 1. 必须
     * 2. 非空
     * 3. 长度为1-255
     * 4. 字符串
     * 5. 必须是根据下面几种：
     *   viewing - 正在审核
     *   confirmed - 通过
     *   reeditted - 再编辑
     *   rejected - 审核不通过
     *   myaudit - 我审核过的
     *   withdraw - 撤回操作
     *   search - 搜索
     */
    protected function validate_criteria_available(Request $req, $paraname = 'criteria', $paralabel = '排序标准')
    {
        // 1
        if (!$req->has($paraname)) {
            return $this->respond_arghas(1, $paralabel);
        }
        $rules = [
            $paraname => [
                'bail',
                // 2
                'required',
                // 3
                'between:1,255',
                function ($attribute, $criteria, $fail) {
                    // 4
                    if (!is_string($criteria)) {
                        $fail('4|排序标准必须是字符串！');
                        return;
                    }
                    $criteriaList = ['viewing', 'confirmed', 'reeditted', 'rejected', 'myaudit', 'withdraw', 'search'];
                    if (!in_array($criteria, $criteriaList)) {
                        $fail('5|排序标准异常值！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            $paraname . '.required' => '2|参数（:attribute）不能为空！',
            $paraname . '.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            $paraname => $paralabel,
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /********** isRank 是否排序 **********/
    /** isRank.available[1-3]
     *
     * 1. 必须
     * 2. 非空
     * 3. 必须是 0 或 1
     */
    protected function validate_isRank_available(Request $req, $paraname = 'isRank', $paralabel = '是否排序')
    {
        // 1
        if (!$req->has($paraname)) {
            return $this->respond_arghas(1, $paralabel);
        }
        $rules = [
            $paraname => [
                'bail',
                // 2
                'required',
                function ($attribute, $isRank, $fail) {
                    // 3
                    if (!in_array($isRank, [0, 1])){
                        $fail('3|是否排序必须为整数 0 或 1！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            $paraname . '.required' => '2|参数（:attribute）不能为空！',
            $paraname . '.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            $paraname => $paralabel,
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /********** keywords 关键字 **********/
    /** keywords.available[1-2]
     *
     * 1. 必须
     * 2. 若非空，则必须是字符串
     */
    protected function validate_keywords_available(Request $req)
    {
        // 1
        if (!$req->has('keywords')) {
            return $this->respond_arghas(1, '关键字');
        }
        // 2
        if ($req->keywords && !is_string($req->keywords)) {
            return $this->respond_x(2, '关键字非空时必须是字符串！', ['keywords']);
        }
        // 通过验证
        return false;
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
}
