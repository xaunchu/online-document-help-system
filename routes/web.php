<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\CommonManager\DataviewArticleCommentController;
use App\Http\Controllers\CommonManager\GridArticleKeywords;

// 1.DiscoveryManager
use App\Http\Controllers\DiscoveryManager\GridAlbumArticleController;
use App\Http\Controllers\DiscoveryManager\HtmlTheAlbumController;
use App\Http\Controllers\DiscoveryManager\HtmlTheCategoryController;
// 2.Categories
use App\Http\Controllers\CategoriesManager\TreeFullCategoriesController;
use App\Http\Controllers\CategoriesManager\GridArticlesController as CGridArticlesController;
use App\Http\Controllers\CategoriesManager\GridSubCategoriesController as GridSubCategoriesController;
// 3.AuditManager
use App\Http\Controllers\AuditManager\AuditController;
// 4.MineManager
use App\Http\Controllers\MineManager\MinePersonal\MemoController as MMemoController;
use App\Http\Controllers\MineManager\MinePersonal\ThumbController;
//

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
use App\Http\Controllers\MineManager\MineHomework\HomeworkOrCourseController;

use App\Http\Controllers\Contributors\HtmlTheArticleController as ContributorsHtmlTheArticleController;
use App\Http\Controllers\Contributors\ListContributorsController;
use App\Http\Controllers\MineManager\MineArticles\DataviewAttachmentsController;
use App\Http\Controllers\MineManager\MineArticles\ModifyAttachmentNameController;
use App\Http\Controllers\MineManager\MineArticles\PublishArticlesController;
use App\Http\Controllers\MineManager\MineArticles\UnpublishArticlesController;
//// {{{{ Start
// 0.General
use App\Http\Controllers\General\Organizations\DatasetController as GeneralOrganizationsDatasetController; // Op101
use App\Http\Controllers\General\Attachments\ImageController;
// 1.Dashboard
use App\Http\Controllers\Dashboard\Articles\DatasetController as DashboardArticlesDatasetController;        // Op101
use App\Http\Controllers\Dashboard\Articles\ThearticleController as DashboardArticlesThearticleController;  // Op102
use App\Http\Controllers\Dashboard\Articles\LikeController as DashboardArticlesLikeController;              // Op211
// 2.Categories
// 3.Audits
use App\Http\Controllers\Audits\Articles\DatasetController as AuditsArticlesDatasetController;
use App\Http\Controllers\Audits\Articles\ThearticleController as AuditsArticlesThearticleController;
use App\Http\Controllers\Audits\Artaudits\DatasetController as AuditsArtauditsDatasetController;
use App\Http\Controllers\Audits\Artaudits\InsertController as AuditsArtauditsInsertController;
// 4.Courses
use App\Http\Controllers\Academic\Courses\CreateController as AcademicCoursesCreateController;
// 5.My
// 51.Statistics
// 52.Memos
// 53.Articles
//  Op1:Article
use App\Http\Controllers\My\Articles\DatasetController as MyArticlesDatasetController;        // Op101
use App\Http\Controllers\My\Articles\ThearticleController as MyArticlesThearticleController;  // Op102
use App\Http\Controllers\My\Articles\UpsertController as MyArticlesUpsertController;          // Op111
//  Op2:Attachment
use App\Http\Controllers\My\Articles\Attachments\DatasetController as MyArticlesAttachmentsDatasetController; // Op201
use App\Http\Controllers\My\Articles\UploadsController as MyArticlesUploadsController;        // Op212
use App\Http\Controllers\My\Articles\Attachments\ModifyController as MyArticlesAttachmentsModifyController; // Op221
use App\Http\Controllers\My\Articles\Attachments\DeletesController as MyArticlesAttachmentsDeletesController; // Op292
//  Op3:Artaudit
use App\Http\Controllers\My\Articles\Artaudits\DatasetController as MyArticlesArtauditsDatasetController; //Op301
use App\Http\Controllers\My\Articles\Artaudits\InsertController as MyArticlesArtauditsInsertController; // Op311
//  Op6:Like
use App\Http\Controllers\My\Articles\Likes\DatasetController as MyArticlesLikesDatasetController; // Op601
//  Op7:Favorite
use App\Http\Controllers\My\Articles\Favorites\DatasetController as MyArticlesFavoritesDatasetController; // Op701
// use App\Http\Controllers\My\Articles\Drafts\DatasetController as MyArticlesDraftsDatasetController; // Op801 (新添加的示例) - 已注释，控制器不存在
// 54.Albums
use App\Http\Controllers\My\Albums\Categories\DatasetController as MyAlbumsCategoriesDatasetController; //Op101
use App\Http\Controllers\My\Albums\Catalbums\DatasetController as MyAlbumsCatalbumsDatasetController; //Op102
use App\Http\Controllers\My\Albums\InsertController as MyAlbumsInsertController; //Op113
use App\Http\Controllers\My\Albums\ModifyController as MyAlbumsModifyController; //Op131
use App\Http\Controllers\My\Albums\DeleteController as MyAlbumsDeleteController; //Op132
use App\Http\Controllers\My\Albums\Catarticles\InsertController as MyAlbumCateArticlesInsertController; //Op202
use App\Http\Controllers\My\Albums\Catarticles\DeleteController as MyAlbumCateArticlesDeleteController; //Op202



// 55.Categories
//// }}}} End
use Illuminate\Http\Request;

Route::middleware('signed')->prefix('images')->group(function () {
  Route::get('icon/{attachmentid}', [ImageController::class, 'icon'])->name('images.icon');
  Route::get('thumbnail/{attachmentid}', [ImageController::class, 'thumbnail'])->name('images.thumbnail');
  Route::get('tiny/{attachmentid}', [ImageController::class, 'tiny'])->name('images.tiny');
  Route::get('small/{attachmentid}', [ImageController::class, 'small'])->name('images.small');
  Route::get('medium/{attachmentid}', [ImageController::class, 'medium'])->name('images.medium');
  Route::get('large/{attachmentid}', [ImageController::class, 'large'])->name('images.large');
  Route::get('original/{attachmentid}', [ImageController::class, 'original'])->name('images.original');
});

///// {{{{ Start
// 0.General
Route::middleware('authcheck')->prefix('general')->group(function () {
  Route::prefix('organizations')->group(function () {
    // Op101
    Route::get('dataset', [GeneralOrganizationsDatasetController::class, 'action']);
  });
});
// 1.Dashboard
Route::prefix('dashboard')->group(function () {
  // Articles
  Route::prefix('articles')->group(function () {
    // Op101
    Route::get('dataset', [DashboardArticlesDatasetController::class, 'action']);
    // Op102
    Route::prefix('thearticle')->group(function () {
      Route::post('images', [DashboardArticlesThearticleController::class, 'images']);
      Route::get('action', [DashboardArticlesThearticleController::class, 'action']);
    });
    // Op211
    Route::post('like', [DashboardArticlesLikeController::class, 'action']);
  });
});
// 2.Categories
// 3.Audits
Route::middleware('authcheck')->prefix('audits')->group(function () {
  Route::prefix('articles')->group(function () {
    Route::get('dataset', [AuditsArticlesDatasetController::class, 'action']);
    Route::get('thearticle', [AuditsArticlesThearticleController::class, 'action']);
  });
  Route::prefix('artaudits')->group(function () {
    Route::get('dataset', [AuditsArtauditsDatasetController::class, 'action']);
    Route::post('insert', [AuditsArtauditsInsertController::class, 'action']);
  });
});
// 4.Courses
// 4.1 教务路由
Route::middleware('authcheck')->prefix('academic')->group(function () {
  Route::prefix('courses')->group(function () {
    Route::post('', [AcademicCoursesCreateController::class, 'action']);  // 教务创建课程
  });
});
// 5.My
Route::middleware('authcheck')->prefix('my')->group(function () {
  // 5.1 Statistics 统计
  // 5.2 Memo 速记
  // 5.3 Articles 文章
  Route::prefix('articles')->group(function () {
    // Op101
    Route::get('dataset', [MyArticlesDatasetController::class, 'action']);
    // Op102
    Route::prefix('thearticle')->group(function () {
      Route::post('images', [MyArticlesThearticleController::class, 'images']);
      Route::get('action', [MyArticlesThearticleController::class, 'action']);
    });
    // Op111
    Route::prefix('upsert')->group(function () {
      Route::get('can', [MyArticlesUpsertController::class, 'can']);
      Route::get('form', [MyArticlesUpsertController::class, 'form']);
      Route::post('images', [MyArticlesUpsertController::class, 'images']);
      Route::post('action', [MyArticlesUpsertController::class, 'action']);
    });
    Route::prefix('attachments')->group(function () {
      // Op201
      Route::get('dataset', [MyArticlesAttachmentsDatasetController::class, 'action']);
      // Op221
      Route::prefix('modify')->group(function () {
        Route::get('can', [MyArticlesAttachmentsModifyController::class, 'can']);
        Route::get('form', [MyArticlesAttachmentsModifyController::class, 'form']);
        Route::put('action', [MyArticlesAttachmentsModifyController::class, 'action']);
      });
      // Op292
      Route::delete('deletes', [MyArticlesAttachmentsDeletesController::class, 'action']);
    });
    // 2.Attachment
    Route::post('uploads', [MyArticlesUploadsController::class, 'action']);
    // 3.Artaudit
    Route::prefix('artaudits')->group(function () {
      // Op301
      Route::get('dataset', [MyArticlesArtauditsDatasetController::class, 'action']);
      // Op311
      Route::prefix('insert')->group(function () {
        Route::get('form', [MyArticlesArtauditsInsertController::class, 'form']);
        Route::post('action', [MyArticlesArtauditsInsertController::class, 'action']);
      });
    });
    // 5.Like
    Route::prefix('likes')->group(function () {
      Route::get('dataset', [MyArticlesLikesDatasetController::class, 'action']);
    });
    // 6.Favorite
    Route::prefix('favorites')->group(function () {
      Route::get('dataset', [MyArticlesFavoritesDatasetController::class, 'action']);
    });
    // 7.Drafts (新添加的示例) - 已注释，控制器不存在
    // Route::prefix('drafts')->group(function () {
    //   Route::get('dataset', [MyArticlesDraftsDatasetController::class, 'action']);
    // });
  });
  // 5.4 Albums 文集
  Route::prefix('albums')->group(function () {
    Route::prefix('categories')->group(function () {
      // Op101
      Route::get('dataset', [MyAlbumsCategoriesDatasetController::class, 'action']);
    });
    Route::prefix('catalbums')->group(function () {
      // Op102
      Route::get('dataset', [MyAlbumsCatalbumsDatasetController::class, 'action']);
    });
    // Op102
    Route::prefix('insert')->group(function () {
      Route::get('can', [MyAlbumsInsertController::class, 'can']);
      Route::get('form', [MyAlbumsInsertController::class, 'form']);
      Route::post('action', [MyAlbumsInsertController::class, 'action']);
    });
    Route::prefix('modify')->group(function () {
      Route::get('can', [MyAlbumsModifyController::class, 'can']);
      Route::get('form', [MyAlbumsModifyController::class, 'form']);
      Route::post('action', [MyAlbumsModifyController::class, 'action']);
    });
    Route::prefix('delete')->group(function () {
      Route::delete('action', [MyAlbumsDeleteController::class, 'action']);
    });
    Route::prefix('catarticles')->group(function () {
      //Op201
      Route::prefix('insert')->group(function () {
        Route::get('can', [MyAlbumCateArticlesInsertController::class, 'can']);
        Route::get('form', [MyAlbumCateArticlesInsertController::class, 'form']);
        Route::post('action', [MyAlbumCateArticlesInsertController::class, 'action']);
      });
      //Op202
      Route::prefix('delete')->group(function () {
        Route::post('action', [MyAlbumCateArticlesDeleteController::class, 'action']);
      });
    });
  });
  // 5.5 Categories 类别
});
// 6.Aboutus
///// }}}} End

Route::get('/misc', function (Request $req) {
  return view('misc')->with([
    'device' => getDevice($req),

  ]);
});
// 公开查看
Route::get('view/article/{id}', function ($id) {
  return view('viewarticle', ['id' => $id]);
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
  Route::prefix('article')->group(function () {
    Route::get('action', [ContributorsHtmlTheArticleController::class, 'action']);
    Route::post('images', [ContributorsHtmlTheArticleController::class, 'images']);
  });
});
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
    // Route::get('default', [MenuItemOrganizationsController::class, 'default']);
    // Route::get('action', [MenuItemOrganizationsController::class, 'action']);
    Route::get('default', [GeneralOrganizationsDatasetController::class, 'default']);
    Route::get('action', [GeneralOrganizationsDatasetController::class, 'action']);
  });
});

// 1. 发现
Route::prefix('DiscoveryManager')->group(function () {

  // 文集
  Route::prefix('GridAlbum')->group(function () {
    Route::get('action', [GridAlbumsController::class, 'action']);
  });
  // 文集中文章
  Route::prefix('GridAlbumArticle')->group(function () {
    Route::get('action', [GridAlbumArticleController::class, 'action']);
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

  // 注意: ArticleFeedBackCreateController 控制器不存在,已注释掉
  // Route::prefix('ArticleFeedback')->group(function () {
  //   Route::post('action', [ArticleFeedBackCreateController::class, 'action']);
  // });
});
// 4. 我的
Route::middleware('authcheck')->prefix('MineManager')->group((function () {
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
    // 添加 - 注意: InsertArticleController 控制器不存在,已注释掉
    // Route::prefix('InsertArticle')->group(function () {
    //   Route::get('can', [InsertArticleController::class, 'can']);
    //   Route::get('form', [InsertArticleController::class, 'form']);
    //   Route::post('action', [InsertArticleController::class, 'action']);
    // });
    // 修改 - 注意: ModifyArticleController 控制器不存在,已注释掉
    // Route::prefix('ModifyArticle')->group(function () {
    //   Route::get('can', [ModifyArticleController::class, 'can']);
    //   Route::get('form', [ModifyArticleController::class, 'form']);
    //   Route::put('action', [ModifyArticleController::class, 'action']);
    // });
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

// 调试路由 - 查看当前用户权限
Route::middleware('authcheck')->get('debug/user-permissions', [App\Http\Controllers\Debug\UserPermissionsController::class, 'index']);

// 新的RESTful风格课程和作业路由（在 MineManager 组外，但保持 authcheck 中间件）
// 学生路由
Route::middleware('authcheck')->prefix('student')->group(function () {
  Route::get('courses', [App\Http\Controllers\Student\Courses\DatasetController::class, 'action']);
  Route::get('courses/{courseId}/assignments', [App\Http\Controllers\Student\Assignments\DatasetController::class, 'action']);
  Route::post('assignments/{assignmentId}/submit', [App\Http\Controllers\Student\Assignments\SubmitController::class, 'action']);
  Route::get('assignments/{assignmentId}/submission', [App\Http\Controllers\Student\Assignments\SubmissionDetailController::class, 'action']);
  Route::get('assignments/{assignmentId}/recommended', [App\Http\Controllers\Student\Assignments\RecommendedController::class, 'action']);
  Route::post('assignments/upload', [App\Http\Controllers\Student\Assignments\UploadController::class, 'action']);
});

// 教师路由
Route::middleware('authcheck')->prefix('teacher')->group(function () {
  Route::get('courses', [App\Http\Controllers\Teacher\Courses\DatasetController::class, 'action']);
  Route::post('courses', [App\Http\Controllers\Teacher\Courses\CreateController::class, 'action']);  // 创建课程
  Route::get('courses/{courseId}/assignments', [App\Http\Controllers\Teacher\Assignments\DatasetController::class, 'action']);
  Route::post('courses/{courseId}/assignments', [App\Http\Controllers\Teacher\Assignments\CreateController::class, 'action']);
  Route::put('assignments/{assignmentId}/update', [App\Http\Controllers\Teacher\Assignments\UpdateController::class, 'action']);  // 更新作业
  Route::get('assignments/{assignmentId}/submitted', [App\Http\Controllers\Teacher\Assignments\SubmittedController::class, 'action']);
  Route::post('assignments/{assignmentId}/submissions/{submissionId}/recommend', [App\Http\Controllers\Teacher\Assignments\RecommendController::class, 'action']);
});

// 助教路由
Route::middleware('authcheck')->prefix('assistant')->group(function () {
  Route::get('courses', [App\Http\Controllers\Assistant\Courses\DatasetController::class, 'action']);
  Route::get('courses/{courseId}/assignments', [App\Http\Controllers\Assistant\Assignments\DatasetController::class, 'action']);
  Route::put('assignments/{assignmentId}/update', [App\Http\Controllers\Assistant\Assignments\UpdateController::class, 'action']);  // 助教更新作业
  Route::post('assignments/{assignmentId}/grade', [App\Http\Controllers\Assistant\Assignments\GradeController::class, 'action']);
});

require __DIR__ . '/web_common.php';
require __DIR__ . '/web_la.php';
