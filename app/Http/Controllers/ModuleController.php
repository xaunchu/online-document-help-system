<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20230622
 * 增加了参数类型约束和返回数据类型。
 * @version 20230616
 * 1.删除了appid相关常量
 * 2.删除了msgid()方法
 * @version 20230611
 * 增加了Cookie的操作，
 * 1.cookie名称的组成cookiename($name)，在给出名称后面附加了模块名和操作名，防止重名，形如：name_moduleid_operationid
 * 2.设置cookie值
 * 3.获取cookie值
 * 4.重新设计了msgid的组成，并增加了构造msgid的方法。  
 * 
 * @version 20220822
 */

namespace App\Http\Controllers;

use GResponse;
use Illuminate\Contracts\Support\MessageBag;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cookie;

abstract class ModuleController extends Controller
{
    protected $moduleid; // 模块编号
    protected $modulename; // 模块名
    protected $operationid; // 操作编号
    protected $operationname; //操作名

    /**
     * Class constructor.
     */
    public function __construct(int $moduleid, string $modulename)
    {
        $this->moduleid = $moduleid;
        $this->modulename = $modulename;
    }

    private function cookiename(string $name): string
    {
        return $name . '_' . $this->moduleid . '_' . $this->operationid;
    }
    protected function setMyCookie(string $name, $val): void
    {
        Cookie::queue(Cookie::forever($this->cookiename($name), $val));
    }
    protected function getMyCookie(string $name)
    {
        return Cookie::get($this->cookiename($name));
    }
    protected function respond_arghas(int $msgid, string $argname): GResponse
    {
        return $this->respond(
            $msgid,
            sprintf('未传入参数（%s）！', $argname),
        );
    }
    protected function respond_validate(MessageBag $errs): GResponse
    {
        foreach ($errs->getMessages() as $para => $str) {
            list($msgid, $msg) = explode('|', $str[0]);
            return $this->respond($msgid, $msg, 'error', [], [$para]);
        }
    }
    protected function respond_x(int $msgid, string $msg, array $paras, string $msgtype = 'error'): GResponse
    {
        return $this->respond($msgid, $msg, $msgtype, [], $paras);
    }
    protected function respond_process(int $msgid, string $msg, string $msgtype, array $data, array $paras = []): GResponse
    {
        return $this->respond($msgid, $msg, $msgtype, $data, $paras);
    }
    protected function respond_success(int $msgid, string $msg, array $data = []): GResponse
    {
        return $this->respond($msgid, $msg, 'success', $data);
    }
    protected function respond_warning(int $msgid, string $msg, array $data = []): GResponse
    {
        return $this->respond($msgid, $msg, 'warning', $data);
    }
    protected function respond_error(int $msgid, string $msg, array $data = []): GResponse
    {
        return $this->respond($msgid, $msg, 'error', $data);
    }
    private function respond(int $msgid, string $msg, string $msgtype = 'error', array $data = [], array $paras = []): GResponse
    {
        return (new GResponse(response([
            'msgid' => $msgid,
            'msg' => $msg,
            'type' => $msgtype,
            'data' => $data,
            'paras' => $paras,
            'moduleid' => $this->moduleid,
            'modulename' => $this->modulename,
            'operationid' => $this->operationid,
            'operationname' => $this->operationname,
            'fullmsgid' => sprintf(
                '%02d-%03d-%s',
                $this->moduleid, // 2位
                $this->operationid, // 3位
                $msgid // 9位: TABLEIDx4+VIDx2+MSGIDx3
            ),
            'fullmsg' => sprintf(
                '%s>%s>%s',
                $this->modulename,
                $this->operationname,
                $msg
            ),
        ])));
    }
}
