/* 个人 */
import 'default-passive-events';
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { DataView as DataViewDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import { Chart as ChartDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";


function templateMemos(item) {
    let template = "";
    if(item.istop == 'y'){
        template += "<div style='background: #eeeeee;'>"
    }
    if(item.name != null){
        template += "<div><h3 style='margin: 0; display: inline; white-space:pre-wrap; font-family: 黑体'>" + item.name + "</h3></div>";
    }
    template += "<p style='margin: 0; display: inline; white-space:pre-wrap; font: 15px 黑体'>" + item.content + "</p>";
    if(item.istop == 'y'){
        template += "</div>"
    }
    return template;
}

var LayoutMinePersonal = ({
    // 01
    layoutMinePersonal: null,
    // 1
    toptoolbar: null,
    // 2
    // 2.1 cellCol1
    // 2.1.1
    tabbarMinepersonal: null,
    // 2.1.1.1
    chartMinepersonal: null,
    // 2.2 cellCol2
    // 2.2.1
    ribbonMinepersonal: null,
    // 2.2.3
    dataviewMymemos: null,
    dataDataviewMymemos: new DataCollection(),
    init(){
        this.layoutMinePersonal = this.layoutMinepersonal_create()
        this.layoutMinepersonal_event()
        this.layoutMinepersonal_reload()
        return this.layoutMinePersonal
    },
    reload(){
        this.dataviewMymemos_reload()
    },
    layoutMinepersonal_create(){
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows:[
                {
                    id: "toptoolbar",
                    hearder:"个人空间菜单",
                    width: "100%",
                    height:"content",
                },
                {
                    type: "line",
                    cols: [
                        {
                            id: "tabbarMinepersonal",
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
                                    id: "ribbonMinepersonal",
                                    height:"content",
                                    width: "content",
                                },
                                {
                                    id: "addcontext",
                                    header: "开始记录",
                                    height: "content",
                                    width: "100%",
                                    collapsable: true,
                                    collapsed: true,
                                    html: "<div class='memo'><textarea id='memotext' rows='12' placeholder=\"记录此刻的想法...\" required style='padding: 8px; line-height:2.0; border: none; resize: none; vertical-align: middle; width: 100%; font: 16px 等线;'></textarea>"
                                },
                                {
                                    id: "dataviewMymemos",
                                    width: "100%",
                                    height:"content",
                                }
                            ]
                        }
                    ]
                }
            ]
        })
        return mylayout;
    },
    layoutMinepersonal_event(){

    },
    layoutMinepersonal_reload(){
        // toptoolbar
        this.toptoolbar = this.toptoolbar_create()
        this.toptoolbar_event()
        this.toptoolbar_reload()
        this.layoutMinePersonal.getCell("toptoolbar").attach(this.toptoolbar)
        /// tabbarMinepersonal
        this.tabbarMinepersonal = this.tabbarMinepersonal_create()
        this.tabbarMinepersonal_event()
        this.tabbarMinepersonal_reload()
        this.layoutMinePersonal.getCell("tabbarMinepersonal").attach(this.tabbarMinepersonal)
        /// ribbonMinepersonal
        this.ribbonMinepersonal = this.ribbonMinepersonal_create()
        this.ribbonMinepersonal_event()
        this.ribbonMinepersonal_reload()
        this.layoutMinePersonal.getCell("ribbonMinepersonal").attach(this.ribbonMinepersonal)
        /// dataviewMymemos
        this.dataviewMymemos = this.dataviewMymemos_create()
        this.dataviewMymemos_event()
        this.dataviewMymemos_reload()
        this.layoutMinePersonal.getCell("dataviewMymemos").attach(this.dataviewMymemos)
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
    toptoolbar_event(){

    },
    toptoolbar_reload(){

    },
    tabbarMinepersonal_create(){
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            css: "dhx_widget--bg_white",
            views: [
                {
                    id: "chartMinepersonal",
                    tab: "统计图",
                },
                {
                    id: "thumb",
                    tab: "获赞",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：0</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "comment",
                    tab: "评论",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：0</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "collect",
                    tab: "收藏",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：0</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的类别树：《XXXX》 </p></div>",
                },
                {
                    id: "use",
                    tab: "引用",
                    html: "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：0</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的类别树：《XXXX》</p></div>",
                },
            ],
        });
        return mytabbar;
    },
    tabbarMinepersonal_event(){

    },
    tabbarMinepersonal_reload(){
        // chartMinepersonal
        this.chartMinepersonal = this.chartMinepersonal_create()
        this.chartMinepersonal_event()
        this.chartMinepersonal_reload()
        this.tabbarMinepersonal.getCell("chartMinepersonal").attach(this.chartMinepersonal)
    },
    chartMinepersonal_create(){
        var mychart = new ChartDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            type: "bar",
            resizable: true,
            scales: {
              bottom: {
                text: "type",
              },
              left: {
                maxTicks: 10,
                max: 250,
                min: 0,
              },
            },
            series: [
              {
                id: "ClickNum",
                value: "点击数",
                color: "#81C4E8",
                fill: "#81C4E8",
              },
              {
                id: "LikeNum",
                value: "获赞数",
                color: "#5E83BA",
                fill: "#5E83BA",
              },
              {
                id: "CiteNum",
                value: "引用数",
                color: "#11448B",
                fill: "#11448B",
              },
              {
                id: "CommentNum",
                value: "评论数",
                color: "#191970",
                fill: "#191970",
              },
            ],
            legend: {
              series: ["ClickNum", "LikeNum", "CiteNum", "CommentNum", ],
              halign: "right",
              valign: "top",
            },
            data: [
                { "type": "文章", "点击数": 200, "获赞数": 52, "引用数": 72, "评论数": 34},
                { "type": "文集", "点击数": 15, "获赞数": 13, "引用数": 2, "评论数": 6},
                { "type": "类别", "点击数": 25, "获赞数": 10, "引用数": 12, "评论数": 14},
            ]
        });
        return mychart;
    },
    chartMinepersonal_event(){
        var that = this;
        var myevents = this.chartMinepersonal.events;
        myevents.on("toggleSeries", id => {
            const keyId = Math.random();
            this.events = [{ keyId, name: "toggleSeries", value: id }].concat(this.events);
        });
        myevents.on("resize", size => {
            const keyId = Math.random();
            this.events = [{ keyId, name: "resize", value: JSON.stringify(size) }].concat(this.events);
        });
        myevents.on("serieClick", (id, value) => {
            const infoSerieClick = { id, value };
            const keyId = Math.random();
            this.events = [{ keyId, name: "serieClick", value: infoSerieClick }].concat(this.events);
        });
    },
    chartMinepersonal_reload(){

    },
    ribbonMinepersonal_create(){
        var myribbon = new RibbonDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                // {
                //     type: "block",
                //     id: "fileBlock",
                //     items: [
                //         {
                //             type: "block",
                //             direction: "row",
                //             items: [
                //                 {
                //                     id: "memoid",
                //                     value: "",
                //                 },
                //                 {
                //                     id: "save",
                //                     value: "保存",
                //                     icon: "dxi dxi-content-save"
                //                 },
                //                 {
                //                     id: "clear",
                //                     value: "清空",
                //                     icon: "dxi dxi-close-circle"
                //                 },
                //                 {
                //                     id: "delete",
                //                     value: "删除",
                //                     icon: "dxi dxi-delete"
                //                 },
                //                 {
                //                     id: "refresh",
                //                     value: "刷新",
                //                     icon: "dxi dxi-rotate-right"
                //                 },
                //                 {
                //                     id: "setTop",
                //                     value: "置顶",
                //                     icon: "dxi dxi-format-vertical-align-top"
                //                 },
                //             ]
                //         }
                //     ]
                // }
                {
                    id: "memoid",
                    value: "",
                },
                {
                    id: "save",
                    value: "保存",
                    icon: "dxi dxi-content-save"
                },
                {
                    id: "clear",
                    value: "清空",
                    icon: "dxi dxi-close-circle"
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
                    id: "setTop",
                    value: "置顶",
                    icon: "dxi dxi-format-vertical-align-top"
                },
            ]
        });
        myribbon.hide("memoid");
        return myribbon;
    },
    ribbonMinepersonal_event(){
        var that = this;
        var myevents = this.ribbonMinepersonal.events;
        myevents.on("click", function (id, e) {
            switch(id){
                case "save":
                    var content = document.getElementById('memotext').value;
                    if(content.trim() != ''){
                        that.memoSave(content);
                    }
                    break;
                case "refresh":
                    that.dataDataviewMymemos.removeAll();
                    that.dataviewMymemos_reload();
                    break;
                case "delete":
                    var memoid = that.dataviewMymemos.getFocus();
                    if (memoid == undefined || memoid.length == 0) {
                        break;
                    } else {
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "确定要删除此便签吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.memoDelete(memoid);
                            }
                        })
                    }
                    break;
                case "clear":
                    document.getElementById('memotext').value = "";
                    break;
                case "setTop":
                    var memoid = that.dataviewMymemos.getFocus();
                    if (memoid == undefined || memoid.length == 0) {
                        break;
                    } else{
                        AjaxDHX.post("MineManager/DataviewMymemos/memoSetTop",{
                            memoid: memoid,
                            _token: that.getCSRF(),
                        })
                        .then(function(res){
                            that.dataviewMymemos_reload();
                        })
                    }
                    break;
            }
        });
    },
    ribbonMinepersonal_reload(){

    },
    dataviewMymemos_create(){
        var mydataview = new DataViewDHX(null, {
            css: "dhx_widget--borderd",
            itemsInRow: 2,
            gap: 5,
            data: this.dataDataviewMymemos,
            template: templateMemos
        })
        return mydataview;
    },
    dataviewMymemos_event(){
        var that = this;
        var myevents = this.dataDataviewMymemos.events;
        // myevents.on("afterEditEnd", function(value){
        //     var memoid = that.dataviewMymemos.getFocusItem();
        //     AjaxDHX.post("/MineManager/DataviewMymemos/memoEdit",{
        //         memoid: memoid,
        //         name: value,
        //         _token: that.getCSRF()
        //     }).then(function(res){
        //         that.dataviewMymemos_reload()
        //     })
        // });
        myevents.on("doubleClick", function(id, e){
            that.layoutMinePersonal.getCell("addcontext").expand();
            that.ribbonMinepersonal.setState({"save": "保存修改", "memoid": id});
            console.log(that.ribbonMinepersonal.getState())
            var item = that.dataviewMymemos.getFocusItem()
            document.getElementById('memotext').value = item.name + "\n" + item.content;
        })
    },
    dataviewMymemos_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/DataviewMymemos/action", {})
        .then(function(res) {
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
                that.dataDataviewMymemos.parse(res.data);
                that.dataviewMymemos.paint();
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    memoSave(content){
        var that = this;
        AjaxDHX.post("/MineManager/DataviewMymemos/memoSave",{
            content: content,
            _token: that.getCSRF()
        }).then(function(res){
            that.dataviewMymemos_reload()
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
    },
    memoDelete(memoid){
        var that = this;
        AjaxDHX.delete("/MineManager/DataviewMymemos/memoDelete", {
            memoid: memoid,
            _token: that.getCSRF(),
        }).then(function(res){
            that.dataviewMymemos.data.remove(memoid);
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

var layoutMinePersonal = LayoutMinePersonal.init()

export{
    layoutMinePersonal
}
