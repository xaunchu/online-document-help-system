/* 个人 */
import 'default-passive-events';
import { DataCollection,
    Layout as LayoutDHX,
    Form as FormDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    DataView as DataViewDHX,
    Chart as ChartDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

document.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        // 阻止默认 ctrl+s 保存事件
        e.preventDefault()
    }
}
function templateMemos(item) {
    let template = "";
    if(item.name != null){
        template += "<div><h3 style='margin: 0; display: inline; white-space:pre-wrap; font-family: 黑体'>" + item.name + "</h3></div>";
    }
    template += "<p style='margin: 0; display: inline; white-space:pre-wrap; font: 15px 黑体'>" + item.content + "</p>";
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
    toolbarMinepersonal: null,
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
                                    id: "toolbarMinepersonal",
                                    height:"content",
                                    width: "content",
                                },
                                {
                                    id: "formMemoEdit",
                                    header: "开始记录",
                                    height: "300px",
                                    width: "content",
                                    collapsable: true,
                                    collapsed: true,
                                },
                                {
                                    id: "dataviewMymemos",
                                    width: "content",
                                    height:"content",
                                    resizable: true,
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
        /// toolbarMinepersonal
        this.toolbarMinepersonal = this.toolbarMinepersonal_create()
        this.toolbarMinepersonal_event()
        this.toolbarMinepersonal_reload()
        this.layoutMinePersonal.getCell("toolbarMinepersonal").attach(this.toolbarMinepersonal)
        /// formMemoEdit
        this.formMemoEdit = this.formMemoEdit_create()
        this.formMemoEdit_event()
        this.formMemoEdit_reload()
        this.layoutMinePersonal.getCell("formMemoEdit").attach(this.formMemoEdit)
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
                {
                    id: "message",
                    tab: "消息",
                }
            ],
        });
        return mytabbar;
    },
    tabbarMinepersonal_event(){
        var that = this;
        var myevents = this.tabbarMinepersonal.events;
        myevents.on("change",function(id){
            switch(id){
                case "thumb":
                    //console.log("dassda");
                    AjaxDHX.get("/MineManager/Most/action")
                    .then(function (res){
                        // document.getElementById("thumb").innerHTML = "点赞量最高的文章" + res.title + "<br/>";
                        console.log(res);
                    }).catch(function (err){
                        console.log(err);
                    });
                    break;
                case "comment":
                    break;
                case "collect":
                    break;
                case "use":
                    break;
            }
        })
    },
    tabbarMinepersonal_reload(){
        // chartMinepersonal
        this.chartMinepersonal = this.chartMinepersonal_create()
        this.chartMinepersonal_event()
        this.chartMinepersonal_reload()
        this.tabbarMinepersonal.getCell("chartMinepersonal").attach(this.chartMinepersonal)
        this.tabbarMinepersonal_event();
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
    toolbarMinepersonal_create(){
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                {
                    type: "spacer"
                },
                {
                    id: "memoid",
                    type: "input",
                    value: "",
                },
                {
                    id: "new",
                    value: "新建",
                    type: "navItem",
                    icon: "dxi dxi-plus"
                },
                {
                    id: "edit",
                    value: "修改",
                    type: "navItem",
                    icon: "dxi dxi-pencil"
                },
                {
                    id: "save",
                    value: "保存",
                    type: "navItem",
                    icon: "dxi dxi-content-save"
                },
                {
                    id: "cancel",
                    value: "取消",
                    type: "navItem",
                    icon: "dxi dxi-close"
                },
                {
                    type: "separator"
                },
                {
                    id: "delete",
                    value: "删除",
                    type: "navItem",
                    icon: "dxi dxi-delete"
                },
                {
                    id: "refresh",
                    value: "刷新",
                    type: "navItem",
                    icon: "dxi dxi-rotate-right"
                },
                {
                    id: "setTop",
                    value: "设为置顶",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-top"
                },
                {
                    id: "setNotTop",
                    value: "取消置顶",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-bottom"
                },
                {
                    type: "spacer"
                },
            ]
        });
        mytoolbar.hide("memoid");
        mytoolbar.hide("setNotTop");
        return mytoolbar;
    },
    toolbarMinepersonal_event(){
        var that = this;
        var myevents = this.toolbarMinepersonal.events;
        myevents.on("click", function (id, e) {
            switch(id){
                case "new":
                    that.toolbarMinepersonal.setState({"memoid": ""});
                    that.formMemoEdit.getItem("memotext").setValue("");
                    that.layoutMinePersonal.getCell("formMemoEdit").expand();
                    break;
                case "edit":
                    var memoid = that.dataviewMymemos.getFocusItem().id
                    that.toolbarMinepersonal.setState({"memoid": memoid});
                    var item = that.dataviewMymemos.getFocusItem()
                    that.formMemoEdit.getItem("memotext").setValue(item.name + "\n" + item.content);
                    that.layoutMinePersonal.getCell("formMemoEdit").expand();
                    break;
                case "save":
                    var memoid = that.toolbarMinepersonal.getState().memoid
                    var content = that.formMemoEdit.getItem("memotext").getValue()
                    if(content.trim() != ''){
                        if(memoid != ""){
                            that.memoEdit(memoid,content);
                        }else{
                            that.memoCreate(content);
                        }
                    }
                    break;
                case "cancel":
                    that.toolbarMinepersonal.setState({"memoid": ""});
                    that.formMemoEdit.getItem("memotext").setValue("");
                    that.layoutMinePersonal.getCell("formMemoEdit").collapse();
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
                            switch (res.type) {
                                case "success":
                                    that.dataviewMymemos_reload();
                                    that.toolbarMinepersonal.hide("setTop")
                                    that.toolbarMinepersonal.show("setNotTop")
                                    break;
                                case "warning":
                                case "error":
                                    Helpers.messageX(res.msg);
                                    break;
                            }
                        })
                    }
                    break;
                case "setNotTop":
                    var memoid = that.dataviewMymemos.getFocus();
                    if (memoid == undefined || memoid.length == 0) {
                        break;
                    } else{
                        AjaxDHX.post("MineManager/DataviewMymemos/memoSetTop",{
                            memoid: memoid,
                            _token: that.getCSRF(),
                        })
                        .then(function(res){
                            switch (res.type) {
                                case "success":
                                    that.dataviewMymemos_reload();
                                    that.toolbarMinepersonal.hide("setNotTop")
                                    that.toolbarMinepersonal.show("setTop")
                                    break;
                                case "warning":
                                case "error":
                                    Helpers.messageX(res.msg);
                                    break;
                            }
                        })
                    }
                    break;
            }
        });
    },
    toolbarMinepersonal_reload(){

    },
    formMemoEdit_create(){
        var myform = new FormDHX(null, {
            width: "100%",
            height: "100%",
            padding: "0px",
            rows: [
                {
                    css: "bg_gray textareaEditor",
                    name: "memotext",
                    type: "textarea",
                    placeholder: "记录此刻的想法...",
                    width: "100%",
                    height: "100%",
                }
            ]
        })
        return myform;
    },
    formMemoEdit_event(){
        var that = this;
        this.formMemoEdit.getItem("memotext").events.on("keydown", function(event) {
            if ((event.ctrlKey || event.metaKey) && event.key == 's') {
                var memoid = that.toolbarMinepersonal.getState().memoid
                var content = that.formMemoEdit.getItem("memotext").getValue()
                if(content.trim() != ''){
                    if(memoid != ""){
                        that.memoEdit(memoid,content);
                    }else{
                        that.memoCreate(content);
                    }
                }
            }
        });
    },
    formMemoEdit_reload(){

    },
    dataviewMymemos_create(){
        var mydataview = new DataViewDHX(null, {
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
        myevents.on("click", function(id, e){
            if(that.dataviewMymemos.getFocusItem().istop == 'y'){
                that.toolbarMinepersonal.hide("setTop")
                that.toolbarMinepersonal.show("setNotTop")
            }else{
                that.toolbarMinepersonal.hide("setNotTop")
                that.toolbarMinepersonal.show("setTop")
            }
        });
        myevents.on("doubleClick", function(id, e){
            that.layoutMinePersonal.getCell("formMemoEdit").expand();
            that.toolbarMinepersonal.setState({"memoid": id});
            var item = that.dataviewMymemos.getFocusItem()
            that.formMemoEdit.getItem("memotext").setValue(item.name + "\n" + item.content);
        })
    },
    dataviewMymemos_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/DataviewMymemos/action", {})
        .then(function(res) {
            switch (res.type) {
                case "success":
                    that.dataDataviewMymemos.parse(res.data)
                    that.dataDataviewMymemos.map(function (item, i) {
                        if(item.istop == 'y'){
                            that.dataDataviewMymemos.update(item.id, {css: "memoTop", template: templateMemos})
                        }
                    });
                    break;
                case "warning":
                case "error":
                    Helpers.messageX(res.msg);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    memoCreate(content){
        var that = this;
        AjaxDHX.post("/MineManager/DataviewMymemos/memoCreate",{
            content: content,
            _token: that.getCSRF()
        }).then(function(res){
            switch (res.type) {
                case "success":
                    that.dataviewMymemos_reload()
                    Helpers.messageX(res.msg);
                    that.formMemoEdit.getItem("memotext").setValue("");
                    that.toolbarMinepersonal.setState({"memoid": ""});
                    break;
                case "warning":
                case "error":
                    Helpers.messageX(res.msg);
                    break;
            }
        })
    },
    memoEdit(memoid, content){
        var that = this;
        AjaxDHX.post("/MineManager/DataviewMymemos/memoEdit",{
            memoid: memoid,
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
