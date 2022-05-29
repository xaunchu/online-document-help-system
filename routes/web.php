<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MemoController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\ClientAuth\LoginController as ClientAuthLoginController;
use App\Http\Controllers\ClientAuth\LogoutController as ClientAuthLogoutController;
use Illuminate\Support\Facades\View;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return view('app');
})->middleware('logincheck');

// 公开查看文章
Route::get('/view/{id}', function ($id) {
    return view('article', ['id' => $id]);
});
Route::get('/article', [ArticleController::class, 'article'])->middleware('logincheck');
Route::get('/articles', [ArticleController::class, 'articles'])->middleware('logincheck');
Route::get('/album', [CategoryController::class, 'album'])->middleware('logincheck');
Route::get('/albums', [CategoryController::class, 'albums'])->middleware('logincheck');
// 文章排行
Route::middleware('logincheck')->prefix('rank')->group((function(){
    Route::get('/articlesOrderByLike',[ArticleController::class,'articlesOrderByLike']);
    Route::get('/articlesOrderByCite',[ArticleController::class,'articlesOrderByCite']);
    Route::get('/articlesOrderByClick',[ArticleController::class,'articlesOrderByClick']);
    Route::get('/articlesOrderByComment',[ArticleController::class,'articlesOrderByComment']);
}));
// 文章操作
Route::get('/articleProperties',[ArticleController::class,'articleProperties'])->middleware('logincheck');
Route::post('/articleClick',[ArticleController::class,'articleClick'])->middleware('logincheck');
Route::post('/articleLike',[ArticleController::class,'articleLike'])->middleware('logincheck');
Route::post('/articleFavorite',[ArticleController::class,'articleFavorite'])->middleware('logincheck');
Route::post('/articleComment',[ArticleController::class,'articleComment'])->middleware('logincheck');

// “类别”功能标签下的页面
Route::middleware('logincheck')->prefix('categories')->group((function(){
    Route::get('/datatreeFullcategories',[CategoryController::class,'datatreeFullcategories']);
    Route::get('/datagridSubcategories',[CategoryController::class,'datagridSubcategories']);
    Route::get('/datagridArticlesOfCategory',[ArticleController::class,'datagridArticlesOfCategory']);
}));

// “我的”功能标签下的页面
Route::middleware('logincheck')->prefix('mine')->group((function(){
    // Personal
    Route::post('/memoSave',[MemoController::class,'memoSave']);
    Route::post('/memoEdit',[MemoController::class,'memoEdit']);
    Route::post('/memoSettop',[MemoController::class,'memoSettop']);
    Route::get('/dataDataviewMymemos',[MemoController::class,'dataDataviewMymemos']);
    Route::delete('/memoDelete',[MemoController::class,'memoDelete']);
    // Article
    Route::get('/datagridMyarticles',[ArticleController::class,'datagridMyarticles']);
    Route::get('/datagridCollectarticles',[ArticleController::class,'datagridCollectarticles']);
    Route::get('/datagridArticles',[ArticleController::class,'datagridArticles']);
    Route::delete('/articlesDelete',[ArticleController::class,'articlesDelete']);
    // Albums
    Route::get('/myAlbums',[CategoryController::class,'myAlbums']);
    Route::get('/datagridAlbums',[CategoryController::class,'datagridAlbums']);
    Route::get('/datagridArticlesNotInclude',[ArticleController::class,'datagridArticlesNotInclude']);
    Route::get('/datagridMyalbums',[CategoryController::class,'datagridMyalbums']);
    Route::get('/datagridAlbumcatalog',[CategoryController::class,'datagridAlbumcatalog']);
    Route::get('/albumPreview', [CategoryController::class, 'albumPreview'])->middleware('logincheck');
    Route::post('/myalbumNew',[CategoryController::class,'myalbumNew']);
    Route::post('/myalbumcatalogAdd',[CategoryController::class,'myalbumAdd']);
    Route::delete('/myalbumDelete',[CategoryController::class,'myalbumDelete']);
    Route::delete('/myalbumDiscard',[CategoryController::class,'myalbumDiscard']);
    Route::delete('/myalbumcatalogDelete',[CategoryController::class,'myalbumcatalogDelete']);
    // collectalbums
    Route::get('/othersAlbums', [CategoryController::class, 'othersAlbums']);
    Route::get('/datagridCollectalbums',[CategoryController::class,'datagridCollectalbums']);
    Route::get('/datagridCollectalbumcatalog',[CategoryController::class,'datagridCollectalbumcatalog']);
    Route::post('/collectAlbumNewCollect',[CategoryController::class,'collectAlbumNewCollect']);
    Route::post('/collectArticleAddTo',[CategoryController::class,'myalbumAdd']);
    // categorytree
    Route::get('/datagridArticlesTree',[ArticleController::class,'datagridArticlesTree']);
    // submit
    Route::post('/articleSubmit',[ArticleController::class,'articleSubmit']);
}));

//上传图片
Route::post('/uploadMedia', [MediaController::class, 'uploadMedia'])->middleware('logincheck');

// 返回认证系统主⻚
Route::get('/xauth', function () {
    if (!env('APP_DEBUG'))
    {
        return redirect(env('MIX_SERVER_URL') );
    }
    return redirect('/');
});
Route::prefix('secret')->group(function ()
{
    Route::get('login/{jwt}', [ClientAuthLoginController::class, 'action']);
    Route::get('logout/{jwt}', [ClientAuthLogoutController::class, 'action']);
});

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
    ]);
});


Route::get('/validate_test', [ArticleController::class, 'validate_test']);
Route::get('/test', [MemoController::class, 'test']);
