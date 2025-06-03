<?php

namespace App\Http\Controllers\General\Attachments;

use App\Http\Controllers\Controller;
use App\Models\Attachment;
use Illuminate\Http\Request;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;
use Intervention\Image\Interfaces\EncodedImageInterface;

class ImageController extends Controller
{
  static $sizes = ['icon', 'thumbnail', 'tiny', 'small', 'medium', 'large', 'original'];
  // icon: 32x32                     使用cover，正方形
  // thumbnail: 100x100              使用cover，正方形
  // tiny:  面积10k(100x100)          使用scale，原始比例
  // small： 面积62.5k(250x250) ->    使用scale，原始比例
  // medium  面积250k(500x500)        使用scale，原始比例
  // large   面积1000k(1000x1000)     使用scale，原始比例
  // original
  private function read($attachmentid, $size): EncodedImageInterface
  {
    if (!in_array($size, self::$sizes)) $size = 'icon';
    $attachment = Attachment::find($attachmentid);
    $mediapath = $attachment->article->mediapath();
    $filename = $attachment->filename();
    $imgMgr = new ImageManager(new Driver());
    $pathfile_orig = storage_path('app') . $mediapath .  $filename;
    $pathfile = $size == 'original' ? $pathfile_orig : $pathfile_orig . '.' . $size;
    if ($size != 'original' && !file_exists($pathfile)) {
      $img = $imgMgr->read($pathfile_orig);
      switch ($size) {
        case 'icon':
          $img = $img->cover(32, 32)->toPng()->save($pathfile);
          break;
        case 'thumbnail':
          $img = $img->cover(100, 100)->toPng()->save($pathfile);
          break;
        case 'tiny':
          $img = $img->scale(100, 100)->toPng()->save($pathfile);
          break;
        case 'small':
          $img = $img->scale(250, 250)->toPng()->save($pathfile);
          break;
        case 'medium':
          $img = $img->scale(500, 500)->toPng()->save($pathfile);
          break;
        case 'large':
          $img = $img->scale(1000, 1000)->toPng()->save($pathfile);
          break;
      }
    }
    $img = $imgMgr->read($pathfile)->toPng();
    return $img;
  }
  public function icon(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'icon');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }
  public function thumbnail(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'thumbnail');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }

  public function tiny(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'tiny');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }
  public function small(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'small');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }

  public function medium(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'medium');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }
  public function large(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'large');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }
  public function original(int $attachmentid): void
  {
    $img = $this->read($attachmentid, 'original');
    ob_clean();
    header('Content-Type: ' . $img->mediaType());
    echo $img->toString();
  }
}
