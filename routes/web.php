<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// 0.General
use App\Http\Controllers\General\MenuItemOrganizationsController;

use App\Http\Controllers\CommonManager\ArticleController as CArticleController;
use App\Http\Controllers\CommonManager\DataviewArticleCommentController;
use App\Http\Controllers\CommonManager\GridArticleKeywords;

// 1.DiscoveryManager
use App\Http\Controllers\DiscoveryManager\GridArticlesLatestController;
//
use App\Http\Controllers\DiscoveryManager\GridArticlesController as DGridArticlesController;
use App\Http\Controllers\DiscoveryManager\GridArticlesLoad;
use App\Http\Controllers\DiscoveryManager\GridArticlesResultController;
use App\Http\Controllers\DiscoveryManager\GridArticlesReadController;
use App\Http\Controllers\DiscoveryManager\GridArticlesLikedController;
use App\Http\Controllers\DiscoveryManager\GridArticlesCitedController;
use App\Http\Controllers\DiscoveryManager\GridAlbumController;
use App\Http\Controllers\DiscoveryManager\GridAlbumArticleController;
use App\Http\Controllers\DiscoveryManager\HtmlTheArticleController;
use App\Http\Controllers\DiscoveryManager\HtmlTheAlbumController;
use App\Http\Controllers\DiscoveryManager\HtmlTheCategoryController;
// 2.Categories
use App\Http\Controllers\CategoriesManager\TreeFullCategoriesController;
use App\Http\Controllers\CategoriesManager\GridArticlesController as CGridArticlesController;
use App\Http\Controllers\CategoriesManager\GridSubCategoriesController as GridSubCategoriesController;
// 3.AuditManager
use App\Http\Controllers\AuditManager\GridArticlesController;
use App\Http\Controllers\AuditManager\HtmlArticleController;
use App\Http\Controllers\AuditManager\AuditController;
use App\Http\Controllers\AuditManager\ArticleFeedbackCreateController;
use App\Http\Controllers\AuditManager\HistoryFeedbackController;
// 4.MineManager
use App\Http\Controllers\MineManager\MinePersonal\MemoController as MMemoController;
use App\Http\Controllers\MineManager\MinePersonal\ThumbController;
// 
use App\Http\Controllers\MineManager\MineArticles\GridArticlesController as MineGridArticlesController;
use App\Http\Controllers\MineManager\MineArticles\InsertArticleController;
use App\Http\Controllers\MineManager\MineArticles\ModifyArticleController;

use App\Http\Controllers\MineManager\MineArticles\ArticlesDeleteController;

use App\Http\Controllers\MineManager\MineAlbums\GridAlbumsController;
use App\Http\Controllers\MineManager\MineAlbums\GridAlbumCatalogController;
use App\Http\Controllers\MineManager\MineAlbums\GridArticlesNotIncludeController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumPreviewController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumCreateController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumDeleteController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumDiscardController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumCatalogAddController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumCatalogRankChangeController;
use App\Http\Controllers\MineManager\MineAlbums\AlbumCatalogDeleteController;

use App\Http\Controllers\MineManager\MineCategories\GridArticlesController as MCGridArticlesController;
use App\Http\Controllers\MineManager\MineCategories\CategoryCreateController;
use App\Http\Controllers\MineManager\MineCategories\CategoryModifyController;
use App\Http\Controllers\MineManager\MineCategories\CategoryDeleteController;
use App\Http\Controllers\MineManager\MineCategories\TreeMyCategoriesController;


use App\Http\Controllers\MineManager\MineArticles\UploadAttachmentsController;
use App\Http\Controllers\MineManager\MineSubmit\AlbumSubmitController;

use App\Http\Controllers\MineManager\MineHomework\ListCourseController;
use App\Http\Controllers\MineManager\MineHomework\ListHomeworkController;
use App\Http\Controllers\MineManager\MineHomework\HomeworkCreateForTeacherController;
use App\Http\Controllers\MineManager\MineHomework\GridMySubmitController;
use App\Http\Controllers\MineManager\MineHomework\HomeworkSubmitController;
use App\Http\Controllers\MineManager\MineHomework\HomeworkOrCourseController;

use App\Http\Controllers\ClientAuth\LoginController as ClientAuthLoginController;
use App\Http\Controllers\ClientAuth\LogoutController as ClientAuthLogoutController;
use App\Http\Controllers\Contributors\HtmlTheArticleController as ContributorsHtmlTheArticleController;
use App\Http\Controllers\Contributors\ListContributorsController;
use App\Http\Controllers\MineManager\MineArticles\DataviewAttachmentsController;
use App\Http\Controllers\MineManager\MineArticles\ModifyAttachmentNameController;
use App\Http\Controllers\MineManager\MineArticles\PublishArticlesController;
use App\Http\Controllers\MineManager\MineArticles\UnpublishArticlesController;
use Illuminate\Http\Request;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the 'web' middleware group. Now create something great!
|
*/

/*Route::get('/', function () {
    return view('app');
})->middleware('logincheck');*/

Route::get('/misc', function (Request $req) {
    return view('misc')->with([
        'device' => getDevice($req),

    ]);
});
// 公开查看
Route::prefix('view')->group(function () {
    // 文章
    Route::get('article/{id}', function ($id) {
        return view('article', ['id' => $id]);
    });
});
Route::prefix('Contributors')->group(function () {
    Route::get('/index/{clientsystemname}', function (Request $req, $clientsystemname) {
        return view('contributors')->with([
            'clientsystemname' => $clientsystemname,
            'device' => getDevice($req),
        ]);
    });
    // 标题列表 
    Route::get('list', [ListContributorsController::class, 'action']);
    // 文章内容
    Route::get('article', [ContributorsHtmlTheArticleController::class, 'action']);
});
Route::get('/articles', [DGridArticlesController::class, 'action'])->middleware('logincheck');
Route::get('/article', [CArticleController::class, 'action'])->middleware('logincheck');

// 文章操作
Route::get('/articleProperties', [CArticleController::class, 'properties'])->middleware('logincheck');
Route::post('/articleClick', [CArticleController::class, 'click'])->middleware('logincheck');
Route::post('/articleLike', [CArticleController::class, 'like'])->middleware('logincheck');
Route::post('/articleFavorite', [CArticleController::class, 'favorite'])->middleware('logincheck');
Route::prefix('DataviewArticleComment')->group(function () {
    Route::get('action', [DataviewArticleCommentController::class, 'action']);
    Route::get('comment', [DataviewArticleCommentController::class, 'comment']);
    Route::post('create', [DataviewArticleCommentController::class, 'create']);
    Route::delete('delete', [DataviewArticleCommentController::class, 'delete']);
});
Route::prefix('GridArticleKeywords')->group(function () {
    Route::get('action', [GridArticleKeywords::class, 'action']);
    Route::post('create', [GridArticleKeywords::class, 'create']);
    Route::delete('delete', [GridArticleKeywords::class, 'delete']);
});
// 0.General 总体框架
Route::prefix('General')->group(function () {
    Route::prefix('MenuItemOrganizations')->group(function () {
        Route::get('default', [MenuItemOrganizationsController::class, 'default']);
        Route::get('action', [MenuItemOrganizationsController::class, 'action']);
    });
});

// 1. 发现
Route::prefix('DiscoveryManager')->group(function () {
    // 最新文章
    Route::prefix('GridArticlesLatest')->group(function () {
        Route::get('action', [GridArticlesLatestController::class, 'action']);
    });


    //加载文章
    Route::prefix('GridArticlesLoad')->group(function () {
        Route::get('action', [GridArticlesLoad::class, 'action']);
    });
    // 查找文章
    Route::prefix('GridArticlesResult')->group(function () {
        Route::get('action', [GridArticlesResultController::class, 'action']);
    });
    // 最多阅读文章
    Route::prefix('GridArticlesRead')->group(function () {
        Route::get('action', [GridArticlesReadController::class, 'action']);
    });
    // 最多点赞文章
    Route::prefix('GridArticlesLiked')->group(function () {
        Route::get('action', [GridArticlesLikedController::class, 'action']);
    });
    // 最多引用文章
    Route::prefix('GridArticlesCited')->group(function () {
        Route::get('action', [GridArticlesCitedController::class, 'action']);
    });
    // 文集
    Route::prefix('GridAlbum')->group(function () {
        Route::get('action', [GridAlbumsController::class, 'action']);
    });
    // 文集中文章
    Route::prefix('GridAlbumArticle')->group(function () {
        Route::get('action', [GridAlbumArticleController::class, 'action']);
    });
    // 文章内容
    Route::prefix('HtmlTheArticle')->group(function () {
        Route::get('action', [HtmlTheArticleController::class, 'action']);
    });
    //文集内容
    Route::prefix('HtmlTheAlbum')->group(function () {
        Route::get('action', [HtmlTheAlbumController::class, 'action']);
    });
});

// 2. 类别
Route::middleware('logincheck')->prefix('CategoriesManager')->group((function () {
    Route::get('/datatreeFullcategories', [TreeFullCategoriesController::class, 'action']);
    Route::get('/datagridArticles', [CGridArticlesController::class, 'action']);
    Route::get('/datagridSubcategories', [GridSubCategoriesController::class, 'action']);
}));

// 3. 审核
Route::prefix('AuditManager')->group(function () {
    Route::post('/action', [AuditController::class, 'action'])->middleware('logincheck');

    //获取所有文章列表
    Route::prefix('GridArticles')->group(function () {
        Route::get('action', [GridArticlesController::class, 'action']);
    });

    // 文章内容
    Route::prefix('HtmlArticle')->group(function () {
        Route::get('action', [HtmlArticleController::class, 'action']);
    });

    Route::prefix('ArticleFeedback')->group(function () {
        Route::post('action', [ArticleFeedBackCreateController::class, 'action']);
    });

    Route::prefix('HistoryFeedbacks')->group(function () {
        Route::get('action', [HistoryFeedbackController::class, 'action']);
    });
});
// 4. 我的
Route::middleware('logincheck')->prefix('MineManager')->group((function () {
    // 1.统计 Statistics
    Route::prefix('Most')->group(function () {
        Route::get('action', [ThumbController::class, 'action']);
        Route::get('');
        Route::get('');
        Route::get('');
    });
    // 2.速记 Memos
    Route::prefix('DataviewMymemos')->group(function () {
        Route::get('action', [MMemoController::class, 'action']);
        Route::get('memo', [MMemoController::class, 'search']);
        Route::post('memoCreate', [MMemoController::class, 'create']);
        Route::post('memoEdit', [MMemoController::class, 'edit']);
        Route::post('memoSetTop', [MMemoController::class, 'setTop']);
        Route::delete('memoDelete', [MMemoController::class, 'delete']);
    });
    // 3.文章 MineArticles
    Route::prefix('MineArticles')->group(function () {
        Route::prefix('GridArticles')->group(function () {
            Route::get('action', [MineGridArticlesController::class, 'action']);
        });
        // 添加
        Route::prefix('InsertArticle')->group(function () {
            Route::get('can', [InsertArticleController::class, 'can']);
            Route::get('form', [InsertArticleController::class, 'form']);
            Route::post('action', [InsertArticleController::class, 'action']);
        });
        // 修改
        Route::prefix('ModifyArticle')->group(function () {
            Route::get('can', [ModifyArticleController::class, 'can']);
            Route::get('form', [ModifyArticleController::class, 'form']);
            Route::put('action', [ModifyArticleController::class, 'action']);
        });
        // 提交发表
        Route::prefix('PublishArticles')->group(function () {
            Route::put('action', [PublishArticlesController::class, 'action']);
        });
        // 撤销发表
        Route::prefix('UnpublishArticles')->group(function () {
            Route::put('action', [UnpublishArticlesController::class, 'action']);
        });
        // 上传附件
        Route::prefix('UploadAttachments')->group(function () {
            Route::post('action', [UploadAttachmentsController::class, 'action']);
        });
        Route::prefix('DataviewAttachments')->group(function () {
            Route::get('action', [DataviewAttachmentsController::class, 'action']);
        });
        Route::prefix('ModifyAttachmentName')->group(function () {
            Route::get('can', [ModifyAttachmentNameController::class, 'can']);
            Route::put('action', [ModifyAttachmentNameController::class, 'action']);
        });
    });
    Route::prefix('ArticlesDelete')->group(function () {
        Route::delete('action', [ArticlesDeleteController::class, 'action']);
    });
    // 文集
    // 左侧文集
    Route::prefix('GridAlbums')->group(function () {
        Route::get('action', [GridAlbumsController::class, 'action']);
    });
    // 新建文集
    Route::prefix('AlbumCreate')->group(function () {
        Route::post('action', [AlbumCreateController::class, 'action']);
    });
    // 删除我的文集
    Route::prefix('AlbumDelete')->group(function () {
        Route::delete('action', [AlbumDeleteController::class, 'action']);
    });
    // 取消收藏别人的文集
    Route::prefix('AlbumDiscard')->group(function () {
        Route::delete('action', [AlbumDiscardController::class, 'action']);
    });
    Route::prefix('AlbumSubmit')->group(function () {
        Route::post('action', [AlbumSubmitController::class, 'action']);
    });
    // 右侧1文集目录
    Route::prefix('GridAlbumCatalog')->group(function () {
        Route::get('action', [GridAlbumCatalogController::class, 'action']);
    });
    Route::prefix('GridArticlesNotInclude')->group(function () {
        Route::get('action', [GridArticlesNotIncludeController::class, 'action']);
    });
    Route::prefix('AlbumCatalogAdd')->group(function () {
        Route::post('action', [AlbumCatalogAddController::class, 'action']);
    });
    Route::prefix('AlbumCatalogRankChange')->group(function () {
        Route::post('action', [AlbumCatalogRankChangeController::class, 'action']);
    });
    Route::prefix('AlbumCatalogDelete')->group(function () {
        Route::delete('action', [AlbumCatalogDeleteController::class, 'action']);
    });
    // 右侧2文集预览
    Route::prefix('AlbumPreview')->group(function () {
        Route::get('action', [AlbumPreviewController::class, 'action']);
    });
    // 类别树
    Route::prefix('GridArticlesTree')->group(function () {
        Route::get('action', [MCGridArticlesController::class, 'action']);
    });

    Route::prefix('MyCategories')->group(function () {
        Route::get('action', [TreeMyCategoriesController::class, 'action']);
    });

    Route::prefix('MyCategoriesCreate')->group(function () {
        Route::post('action', [CategoryCreateController::class, 'action']);
    });

    Route::prefix('MyCategoriesDelete')->group(function () {
        Route::delete('action', [CategoryDeleteController::class, 'action']);
    });

    Route::prefix('MyCategoriesModify')->group(function () {
        Route::post('action', [CategoryModifyController::class, 'action']);
    });

    //作业

    //获取我的课程
    Route::prefix('MyCourses')->group(function () {
        Route::get('action', [ListCourseController::class, 'action']);
    });

    //获取我的提交
    Route::prefix('MySubmit')->group(function () {
        Route::get('action', [GridMySubmitController::class, 'action']);
    });

    //获取课程相关作业
    Route::prefix('MyHomework')->group(function () {
        Route::get('action', [ListHomeworkController::class, 'action']);
    });

    Route::prefix('HomeworkAssignCreate')->group(function () {
        Route::post('action', [HomeworkCreateForTeacherController::class, 'action']);
    });

    Route::prefix('HtmlTheCategory')->group(function () {
        Route::get('action', [HtmlTheCategoryController::class, 'action']);
    });

    Route::prefix('IsHomeworkOrCourse')->group(function () {
        Route::get('action', [HomeworkOrCourseController::class, 'action']);
    });
}));


// 返回认证系统主⻚
/*Route::get('/xauth', function () {
    if (!env('APP_DEBUG')) {
        return redirect(env('MIX_SERVER_URL'));
    }
    return redirect('/');
});
Route::prefix('secret')->group(function () {
    Route::get('login/{jwt}', [ClientAuthLoginController::class, 'action']);
    Route::get('logout/{jwt}', [ClientAuthLogoutController::class, 'action']);
});*/

Route::get('/users/getinfo', function () {
    return response(
        [
            'msgid' => Auth::check() ? 200 : 201, 'msg' => Auth::check() ? '获取用户信息成功！' : '获取用户信息失败！',
            'errs' => [],
            'data' => [
                'realname' => Auth::check() ? Auth::user()->realname : '未登录',
                'name' => Auth::check() ? Auth::user()->name : '',
                'tagzhname' => Auth::check() ? Auth::user()->tagzhname : '',
                'url' => ('APP_DEBUG') ? '' : env('MIX_SERVER_URL'),
            ],
        ]
    );
});
require __DIR__ . '/web_common.php';
require __DIR__ . '/web_la.php';
