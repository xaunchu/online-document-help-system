<?php

namespace App\Http\Controllers\MineManager;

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
use App\Models\Memo;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;

class ModuleMineManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(4, '我的');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }

    /********** title 文章标题 **********/
    /** title.available[1-4]
     *
     * 1. 必须
     * 2. 非空
     * 3. 长度1-255
     * 4. 字符串
     */
    protected function validate_title_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('title')) {
            return $this->respond_arghas(1, '便签标题');
        }
        $rules = [
            'title' => [
                // 2. 非空
                'required',
                // 3. 1-255
                'between:1,255',
                function ($attribute, $title, $fail) {
                    // 4
                    if(!is_string($title)){
                        $fail('4|文章标题必须是字符串');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'title.required' => '2|参数（:attribute）不能为空！',
            'title.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            'title' => '文章标题',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** content 便签内容、文章内容 **********/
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

    /********** name 便签标题、文章标题 **********/
    /** name.available[1-4]
     *
     * 1. 必须
     * 2. 非空
     * 3. 长度1-255
     * 4. 字符串
     */
    protected function validate_name_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('name')) {
            return $this->respond_arghas(1, '便签/文章标题');
        }
        
        $rules = [
            'name' => [
                // 2. 非空
                'required',
                // 3. 1-255
                'between:1,255',
                function ($attribute, $name, $fail) {
                    // 4
                    if(!is_string($name)){
                        $fail('4|便签/文章标题必须是字符串');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'name.required' => '2|参数（:attribute）不能为空！',
            'name.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            'name' => '便签/文章标题',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** memeoid 便签编号 **********/
    /** memoid.available[1-5]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 便签存在
     * 5. 便签创建者存在
     */
    protected function validate_memoid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('memoid')) {
            return $this->respond_arghas(1, '便签编号');
        }
        $rules = [
            'memoid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $memoid, $fail) {
                    // 4. 便签存在
                    $memo = Memo::find($memoid);
                    if (is_null($memo)) {
                        $fail('4|便签不存在！');
                        return;
                    }
                    // 5. 便签创建者存在
                    if (!User::where('uuid', $memo->creatoruuid)->exists()) {
                        $fail('5|便签创建者不存在！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'memoid.required' => '2|参数（:attribute）不能为空！',
            'memoid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'memoid' => '便签编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /** memoid.controllable 可控制[31]
     *
     * 31: 我需要是便签创建者
     */
    protected function validate_memoid_controllable(Request $req)
    {
        $rules = [
            'memoid' => [
                'bail',
                function ($attribute, $memoid, $fail) {
                    $memo = Memo::find($memoid);
                    if ($memo->creatoruuid == Auth::User()->uuid) {
                        // 自己的
                    } else {
                        $fail('31|普通私有便签，而您不是其创建者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'memoid' => '便签编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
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

    /********** articleids 文章编号集合 **********/
    /** articleid.available[1-3]
     *
     * 1. 必须
     * 2. 非空
     * 3. 对于每一个文章进行验证
     *   3.1 非空
     *   3.2 整数
     *   3.3 文章存在
     *   3.4 文章未被删除
     *   3.5 文章作者存在
     */
    protected function validate_articleids_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('articleids')) {
            return $this->respond_arghas(1, '文章编号集合');
        }
        $rules = [
            'articleids' => [
                // 2. 非空
                'required',
                function ($attribute, $articleids, $fail) {
                    foreach ($articleids as $articleid) {
                            // 3.1 非空
                            if(empty($articleid)) {
                                $fail('3.1|文章编号不能为空！');
                                return;
                            }
                            // 3.2 是整数
                            if (gettype($articleid)!='integer') {
                                $fail('3.2|文章编号必须是整数！传入的是'.gettype($articleid));
                                return;
                            }
                            // 3.3. 文章存在
                            $article = Article::find($articleid);
                            if (is_null($article)) {
                                $fail('3.3|文章不存在！');
                                return;
                            }
                            // 3.4. 文章未被删除
                            if ($article->isdeleted == 'y') {
                                $fail('3.4|文章已被删除！');
                                return;
                            }
                            // 3.5. 文章作者存在
                            if (!User::where('uuid', $article->creatoruuid)->exists()) {
                                $fail('3.5|文章作者不存在！');
                                return;
                            }
                    }
                },
            ],
        ];
        $messages = [
            'articleids.required' => '2|参数（:attribute）不能为空！',
        ];
        $attributes = [
            'articleids' => '文章编号集合',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** albumname 文集名 **********/
    /** name.available[1-4]
     *
     * 1. 必须
     * 2. 非空
     * 3. 长度1-255
     * 4. 字符串
     */
    protected function validate_albumname_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('albumname')) {
            return $this->respond_arghas(1, '文集名');
        }
        $rules = [
            'albumname' => [
                // 2. 非空
                'required',
                // 3. 1-255
                'between:1,255',
                function ($attribute, $name, $fail) {
                    // 4
                    if(!is_string($name)){
                        $fail('4|文集名必须是字符串');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'albumname.required' => '2|参数（:attribute）不能为空！',
            'albumname.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            'albumname' => '文集名',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /********** albumid 文集编号 **********/
    /** albumid.available[1-5]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 文集存在
     * 5. 文集创建者存在
     */
    protected function validate_albumid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('albumid')) {
            return $this->respond_arghas(1, '文集编号');
        }
        $rules = [
            'albumid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $albumid, $fail) {
                    // 4. 文集存在
                    $album = Category::find($albumid);
                    if (is_null($album)) {
                        $fail('4|文集不存在！');
                        return;
                    }else{
                        if (!$album->type == 'album') {
                            $fail('4|文集不存在！');
                            return;
                        }
                    }
                    // 5. 文集创建者存在
                    if (!User::where('uuid', $album->creatoruuid)->exists()) {
                        $fail('5|文集创建者不存在！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'albumid.required' => '2|参数（:attribute）不能为空！',
            'albumid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'albumid' => '文集编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** albumid.controllable 可控制[31]
     *
     * 31: 我需要是文集创建者或文集管理者
     */
    protected function validate_albumid_controllable(Request $req)
    {
        $rules = [
            'albumid' => [
                'bail',
                function ($attribute, $albumid, $fail) {
                    $album = Category::find($albumid);
                    if ($album->creatoruuid == Auth::User()->uuid || $album->adminuuid == Auth::User()->uuid) {
                        // 自己的或自己管理的
                    } else {
                        $fail('31|私有文集，而您不是其创建者或管理者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'albumid' => '文集编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** albumid.discardable 可丢弃[41]
     *
     * 41: 我需要是文集收藏者
     */
    protected function validate_albumid_discardable(Request $req)
    {
        $rules = [
            'albumid' => [
                'bail',
                function ($attribute, $albumid, $fail) {
                    $album = Category::find($albumid);
                    if ($album->favorites->where('uuid', Auth::user()->uuid)->count() != 0) {
                        $fail('31|您不是其收藏者！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'albumid' => '文集编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** isprivate 是否私有 **********/
    /** isprivate.available[1-3]
     *
     * 1. 必须
     * 2. 非空
     * 3. 必须是 0 或 1
     */
    protected function validate_isprivate_available(Request $req)
    {
        // 1
        if (!$req->has('isprivate')) {
            return $this->respond_arghas(1, '是否私有');
        }
        $rules = [
            'isprivate' => [
                'bail',
                // 2
                'required',
                function ($attribute, $isRank, $fail) {
                    // 3
                    if (!in_array($isRank, [0, 1])){
                        $fail('3|是否私有必须为整数 0 或 1！');
                        return;
                    }
                },
            ],
        ];
        $messages = [
            'isprivate.required' => '2|参数（:attribute）不能为空！',
            'isprivate.between' => '3|参数（:attribute）长度必须是1-255字符！',
        ];
        $attributes = [
            'isprivate' => '是否私有',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }
    }

    /********** remark 文集描述 **********/
    /** remark.available[1-3]
     *
     * 1. 必须
     * 2. 非空
     * 3. 字符串
     */
    protected function validate_remark_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('remark')) {
            return $this->respond_arghas(1, '文集描述');
        }
        $rules = [
            'remark' => [
                // 2. 非空
                'required',
                function ($attribute, $remark, $fail) {
                    if(!is_string($remark)){
                        $fail('3|文集描述必须是字符串');
                    }
                },
            ],
        ];
        $messages = [
            'remark.required' => '2|参数（:attribute）不能为空！',
        ];
        $attributes = [
            'remark' => '文集描述',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** categoryid 类别编号 **********/
    /** categoryid.available[1-6]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 类别存在或为0（未分类）
     * 5. 类别创建者
     * 6. 管理者存在
     */
    protected function validate_categoryid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('categoryid')) {
            return $this->respond_arghas(1, '类别编号');
        }
        $rules = [
            'categoryid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $categoryid, $fail) {
                    if($categoryid != 0){
                        // 4. 类别存在
                        $category = Category::find($categoryid);
                        if (is_null($category)) {
                            $fail('4|类别不存在！');
                            return;
                        }else{
                            if (!$category->type == 'category') {
                                $fail('4|类别不存在！');
                                return;
                            }
                        }
                        // 5. 类别创建者存在
                        if (!User::where('uuid', $category->creatoruuid)->exists()) {
                            $fail('5|类别创建者不存在！');
                            return;
                        }
                        // 6. 类别管理者存在
                        if (!User::where('uuid', $category->adminuuid)->exists()) {
                            $fail('6|类别管理者不存在！');
                            return;
                        }
                    }
                },
            ],
        ];
        $messages = [
            'categoryid.required' => '2|参数（:attribute）不能为空！',
            'categoryid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'categoryid' => '类别编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** categoryid.controllable 可控制[31]
     *
     * 31: 我需要是类别创建者或类别管理者
     */
    protected function validate_categoryid_controllable(Request $req)
    {
        $rules = [
            'categoryid' => [
                'bail',
                function ($attribute, $categoryid, $fail) {
                    $category = Category::find($categoryid);
                    if ($category->creatoruuid == Auth::User()->uuid || $category->adminuuid == Auth::User()->uuid) {
                        // 自己的
                    } else {
                        $fail('31|私有类别，而您不是其创建者或管理者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'categoryid' => '类别编号',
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

    /********** createtime 创建时间 **********/
    /** createtime.available[1-2]
     *
     * 1. 必须
     * 2. 格式正确
     *   不过这是系统自动的返回值
     */
    protected function validate_createtime_available(Request $req)
    {
        // 1
        if (!$req->has('createtime')) {
            return $this->respond_arghas(1, '创建时间');
        }
        // 2
        $rules = [
            'createtime' => [
                'bail',
                function ($attribute, $createtime, $fail) {
                    if (!is_string($createtime)) {
                        $fail('2|时间格式不正确！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'createtime' => '类别编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }
        // 通过验证
        return false;
    }

    /********** file 文件 **********/
    /** file.available[1-2]
     *
     * 1. 文件类型正确
     * 2. 其他错误
     */
    protected function validate_file_available(Request $req)
    {
        // 1
        if (!$req->has('simplevault')) {
            return $this->respond_arghas(1, '文件');
        }
        // 2
        $rules = [
            'simplevault' => [
                'bail',
                function ($attribute, $simplevault, $fail) {
                    $files = $simplevault;
                    foreach($files as $file){
                        $mime_type = $file->getMimeType();
                        $allowedMimeTypes = array("image/jpeg", "image/png", "image/gif", "image/svg-xml", "video/mp4", "video/x-msvideo", "video/quicktime");
                        if (!in_array($mime_type, $allowedMimeTypes))
                        {
                            $fail('1|不支持的文件格式');
                            return;
                        }
                        $errors = $file->getError();
                        if ($errors > 0)
                        {
                            $fail("2|错误：". $errors);
                            return;
                        }
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'simplevault' => '文件二进制',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }
        // 通过验证
        return false;
    }

    /********** start 起始rank **********/
    /** start.available[1-5]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     */
    protected function validate_start_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('start')) {
            return $this->respond_arghas(1, '起始rank');
        }
        $rules = [
            'start' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer'
            ],
        ];
        $messages = [
            'start.required' => '2|参数（:attribute）不能为空！',
            'start.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'start' => '起始rank',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }

    /********** target 目标rank **********/
    /** target.available[1-5]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     */
    protected function validate_target_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('target')) {
            return $this->respond_arghas(1, '目标rank');
        }
        $rules = [
            'target' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer'
            ],
        ];
        $messages = [
            'target.required' => '2|参数（:attribute）不能为空！',
            'target.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'target' => '目标rank',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
}
