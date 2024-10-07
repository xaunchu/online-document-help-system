<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artclick;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artclicksByArticleid
{
	use Trait_common;
	abstract protected function validate_artclicks(Collection $artclicks, Collection $keys): ?GResponse;
	static
		$artclicks22_default = 'artclicks22_default',
		$artclicks22_no     = 'artclicks22_no',     // #010
		$artclicks22_single = 'artclicks22_single', // #011
		$artclicks22_any    = 'artclicks22_any';    // #012
	protected function validate_artclicksByArticleid(int $articleid, Collection $keys): ?Response
	{
		// 1
		$vid = 22;
		$taggedtable = 'artclicks' . $vid;
		if (!validtable($keys, $taggedtable)) {
			return null;
		}

		// 2
		$artclicks = Artclick::where('articleid', $articleid)->get();
		// 10:no
		$gres = valid_key(10, self::$artclicks22_no, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->isEmpty();
		}, '文章点击记录不存在！', '文章点击记录并非不存在！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
		// 11:single
		$gres = valid_key(11, self::$artclicks22_single, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->count() == 1;
		}, '存在1条点击记录！', '并非存在1条点击记录！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
		// 12:any
		$gres = valid_key(12, self::$artclicks22_any, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->isNotEmpty();
		}, '存在点击记录！', '并不存在点击记录！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

		// 3
		rmcolval($keys, self::${$taggedtable . '_default'});
		if (validtable($keys, $taggedtable)) {
			klog(__FILE__, __LINE__, '存在未完成的验证！');
		}

		// 4
		if ($artclicks->isNotEmpty()) {
			$gres_artclicks = $this->validate_artclicks($artclicks, $keys);
			if ($gres_artclicks && !$gres_artclicks->issuccess()) {
				return $gres_artclicks;
			}
		}

		// 5
		return $this->respond_success(0, '根据文章编号验证多个点击记录成功！');
	}
}
