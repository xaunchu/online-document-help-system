/* 个人 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { DataView as DataViewDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";


function templateTips(item) {
    let template = "<h3 style='margin: 0; display: inline; white-space:pre-wrap'>" + item.value + "</h3>";
    return template;
}

var LayoutMinepersonal = ({
    layoutMinepersonal: null,
    toptoolbar: null,
    tabbar: null,
    ribbonMinepersonal: null,
    dataviewMytips: null,
    dataDataviewMytips: new DataCollection(),
    init(){
        this.layoutMinepersonal = this.layoutMinepersonal_create()
        /// toptoolbar
        this.toptoolbar = this.toptoolbar_create()
        this.layoutMinepersonal.getCell("menu").attach(this.toptoolbar)
        /// tabbarMinepersonal
        this.tabbarMinepersonal = this.tabbarMinepersonal_create()
        this.layoutMinepersonal.getCell("mydata").attach(this.tabbarMinepersonal)
        /// ribbonMinepersonal
        this.ribbonMinepersonal = this.ribbonMinepersonal_create()
        this.ribbonMinepersonal_event()
        this.layoutMinepersonal.getCell("ribbonbar").attach(this.ribbonMinepersonal)
        /// dataviewMytips
        this.dataviewMytips = this.dataviewMytips_create()
        this.dataviewMytips_reload()
        this.dataviewMytips_event()
        this.layoutMinepersonal.getCell("dataviewMytips").attach(this.dataviewMytips)
        return this.layoutMinepersonal
    },
    reload(){
        this.dataviewMytips_reload()
    },
    layoutMinepersonal_create(){
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows:[
                {
                    id: "menu",
                    hearder:"个人空间菜单",
                    width: "100%",
                    height:"content",
                },
                {
                    type: "line",
                    cols: [
                        {
                            id: "mydata",
                            header: "数据统计",
                            height:"content",
                            width: "51.7%",
                            type: "line",
                            collapsable: true,
                            resizable: true,
                        },
                        { 
                            id: "quickadd",
                            header: "快速添加",
                            type: "line",
                            collapsable: false,
                            rows:[
                                {
                                    type: "none", 
                                    id: "ribbonbar", 
                                    height:"content",
                                    width: "content",
                                },
                                {
                                    id: "addcontext", 
                                    height: "content",
                                    width: "100%",       
                                    html: "<textarea id='tiptext' rows='7' cols='60' placeholder=\"记录此刻的想法...\" required style='line-height:150%; border: none; resize: none; width: 100%; height: 100%; font-size: 14px; font-family: 等线;'></textarea>"          
                                },
                                {
                                    id: "dataviewMytips", 
                                    width: "100%"           
                                }
                            ]
                        }
                    ]
                }
            ]
        })
        return mylayout;
    },
    toptoolbar_create(){
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--border_bottom dhx_widget--bg_white",
            navigationType: "pointer",
            data: [
                {
                    id:"motto",
                    type: "title",
                    icon: "iconfont icon-qianming",
                    value: "个性签名"
                }, 
                {
                    type: "separator"
                },
                {
                    id:"mottocontent",
                    value: "求实创造，为人师表"
                },
            ],
        });
        return mytoolbar;
    },
    tabbarMinepersonal_create(){
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            css: "dhx_widget--bg_white",
            views: [
                {
                    id: "datachart",
                    tab: "统计图",
                    // html: "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/echarts/personaldata.html'></iframe></div> "  
                },
                {
                    id: "thumb",
                    tab: "获赞",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：9999</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "comment",
                    tab: "评论",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：9999</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "collect",
                    tab: "收藏",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：9999</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "use",
                    tab: "引用",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：9999</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的类别树：《XXXX》</p></div>",
                },
            ],
        });
        return mytabbar;
    },
    ribbonMinepersonal_create(){
        var myribbon = new RibbonDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                {
                    type: "block",
                    id: "fileBlock",
                    items: [
                        {
                            type: "block",
                            direction: "row",
                            items: [
                                {
                                    id: "save",
                                    value: "保存",
                                    icon: "dxi dxi-content-save"
                                },
                                {
                                    id: "delete",
                                    value: "删除",
                                    icon: "dxi dxi-delete"
                                },
                                {
                                    id: "refresh",
                                    value: "刷新",
                                    icon: "dxi dxi-rotate-right"
                                },
                                {
                                    id: "clear",
                                    value: "清空",
                                    icon: "dxi dxi-close-circle"
                                },
                            ]
                        }
                    ]
                }
            ]
        });
        return myribbon;
    },
    ribbonMinepersonal_event(){
        var that = this;
        var myevents = this.ribbonMinepersonal.events;
        myevents.on("click", function (id, e) {
            switch(id){
                case "save":
                    var content = document.getElementById('tiptext').value;
                    that.tipSave(content);
                    break;
                case "refresh":
                    that.dataviewMytips_reload();
                    break;
                case "delete":
                    var tipid = that.dataviewMytips.getFocus();
                    if (tipid.length == 0) {
                        AlertDHX({
                            text: "请选中要删除的用户记录！",
                            buttons: ["关闭"],
                        });
                    } else {
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "确定要删除此标签吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.tipDelete(tipid);
                            }
                        })
                    }
                    break;
                case "clear":
                    document.getElementById('tiptext').value = "";
                    break;
            }
        });
    },
    dataviewMytips_create(){
        var mydataview = new DataViewDHX(null, {
            css: "dhx_widget--borderd",
            itemsInRow: 1,
            gap: 5,
            editable: true,
            data: this.dataDataviewMytips,
            template: templateTips
        })
        return mydataview;
    },
    dataviewMytips_reload() {
        var that = this;
        AjaxDHX.get("/mine/dataDataviewMytips", {})
        .then(function (res) {
            switch (res.msgid) {
            case 100: // 验证器未通过
                var field;
                for (field in res.errs) {
                    AlertDHX({
                        header: field,
                        text: res.errs[field].join(""),
                        buttons: ["关闭"],
                    });
                }
                break;
            case 200: // 正常获取数据
            case 201: // 获取空数据
                that.dataDataviewMytips.parse(res.data);
                that.dataviewMytips.paint();
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    dataviewMytips_event(){
        var that = this;
        var myevents = this.dataDataviewMytips.events;
        myevents.on("afterEditEnd", function(value){
            var id = that.dataviewMytips.getFocus();
            AjaxDHX.post("/mine/tipEdit",{
                id: id,
                content: value,
                _token: that.getCSRF()
            }).then(function(res){
                that.dataviewMytips_reload()
                // MessageDHX({
                //     text: res.msg,
                //     expire: 1000
                // })
            })
        });
    },
    tipSave(content){
        var that = this;
        AjaxDHX.post("/mine/tipSave",{
            content: content,
            _token: that.getCSRF()
        }).then(function(res){
            that.dataviewMytips_reload()
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
    },
    tipDelete(tipid){    
        var that = this;
        AjaxDHX.delete("/mine/tipDelete", {
            tipid: tipid,
            _token: that.getCSRF(),
        }).then(function(res){
            that.dataviewMytips.data.remove(tipid);
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})


export{
    LayoutMinepersonal
}