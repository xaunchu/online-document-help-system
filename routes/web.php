<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\OrgmgrController;
use App\Http\Controllers\ToporgController;
use App\Http\Controllers\GroupuserController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\TipsController;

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
    return view('welcome');
});

Route::get('/article', [ArticleController::class, 'article']);


// “类别”功能标签下的页面
Route::prefix('categories')->group((function(){
    Route::get('/datatreeFullcategories',[CategoryController::class,'datatreeFullcategories']);
    Route::get('/datagridSubcategories',[CategoryController::class,'datagridSubcategories']);
    Route::get('/datagridArticles',[ArticleController::class,'datagridArticles']);
    Route::post('/articleInsert',[ArticleController::class,'articleInsert']);
}));

// “我的”功能标签下的页面
Route::prefix('mine')->group((function(){
    Route::get('/ribbonMytips',[TipsController::class,'ribbonMytips']);
    Route::get('/datagridMytips',[TipsController::class,'datagridMytips']);

    Route::get('/datagridMyarticles',[ArticleController::class,'datagridMyarticles']);

    Route::get('/datagridMyalbums',[CategoryController::class,'datagridMyalbums']);
    Route::get('/datagridMyalbumcatalog',[CategoryController::class,'datagridMyalbumcatalog']);
    Route::get('/myalbumsDelete',[CategoryController::class,'myalbumsDelete']);
    Route::get('/myalbumcatalogDelete',[CategoryController::class,'myalbumcatalogDelete']);

    Route::get('/datagridCollectalbums',[CategoryController::class,'datagridCollectalbums']);
    Route::get('/datagridCollectalbumcatalog',[CategoryController::class,'datagridCollectalbumcatalog']);
}));

Route::get('/mygroups', function () {
    return view('mygroups');
});
Route::get('/validate_test', [GroupuserController::class, 'validate_test']);

