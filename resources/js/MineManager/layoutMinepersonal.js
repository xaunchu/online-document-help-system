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
    item.value = item.name;
    let template = "";
    if(item.name != null){
        template += "<div><h3 style='margin: 0; display: inline; white-space:pre-wrap; font-family: 黑体'>" + item.name + "</h3></div>";
    }
    template += "<p style='margin: 0; display: inline; white-space:pre-wrap; font: 15px 黑体'>" + item.content + "</p>";
    return template;
}

var LayoutMinepersonal = ({
    layoutMinepersonal: null,
    toptoolbar: null,
    tabbar: null,
    chartMinepersonal: null,
    ribbonMinepersonal: null,
    dataviewMymemos: null,
    dataDataviewMymemos: new DataCollection(),
    init(){
        this.layoutMinepersonal = this.layoutMinepersonal_create()
        /// toptoolbar
        this.toptoolbar = this.toptoolbar_create()
        this.layoutMinepersonal.getCell("menu").attach(this.toptoolbar)
        /// tabbarMinepersonal
        this.tabbarMinepersonal = this.tabbarMinepersonal_create()
        this.layoutMinepersonal.getCell("mydata").attach(this.tabbarMinepersonal)
        // chartMinepersonal
        this.chartMinepersonal = this.chartMinepersonal_create()
        //this.chartMinepersonal.data.load("https://dhtmlx.github.io/react-widgets/static/chart.json")
        this.chartMinepersonal_event()
        this.tabbarMinepersonal.getCell("datachart").attach(this.chartMinepersonal)
        /// ribbonMinepersonal
        this.ribbonMinepersonal = this.ribbonMinepersonal_create()
        this.ribbonMinepersonal_event()
        this.layoutMinepersonal.getCell("ribbonbar").attach(this.ribbonMinepersonal)
        /// dataviewMymemos
        this.dataviewMymemos = this.dataviewMymemos_create()
        this.dataviewMymemos_reload()
        this.dataviewMymemos_event()
        this.layoutMinepersonal.getCell("dataviewMymemos").attach(this.dataviewMymemos)
        return this.layoutMinepersonal
    },
    reload(){
        this.dataviewMymemos_reload()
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
                                    html: "<div class='memo'><textarea id='memotext' rows='10' placeholder=\"记录此刻的想法...\" required style='padding: 8px; line-height:2.0; border: none; resize: none; vertical-align: middle; width: 100%; font: 16px 等线;'></textarea>"          
                                },
                                {
                                    id: "dataviewMymemos", 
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
                                    id: "settop",
                                    value: "置顶",
                                    icon: "dxi dxi-format-vertical-align-top"
                                },
                                {
                                    id: "unsettop",
                                    value: "取消置顶",
                                    icon: "dxi dxi-format-vertical-align-bottom"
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
                case "settop":
                    var memoid = that.dataviewMymemos.getFocus();
                    if (memoid == undefined || memoid.length == 0) {
                        break;
                    } else{
                        AjaxDHX.post("mine/memoSettop",{
                            id: memoid, 
                            settop: 1, 
                            _token: that.getCSRF(),
                        })
                        .then(function(res){
                            that.dataviewMymemos_reload();
                        })
                    }
                    break;
                case "unsettop":
                    var memoid = that.dataviewMymemos.getFocus();
                    if (memoid == undefined || memoid.length == 0) {
                        break;
                    } else{
                        AjaxDHX.post("mine/memoSettop",{
                            id: memoid, 
                            settop: 0, 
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
    dataviewMymemos_create(){
        var mydataview = new DataViewDHX(null, {
            css: "dhx_widget--borderd",
            itemsInRow: 1,
            gap: 5,
            editable: true,
            data: this.dataDataviewMymemos,
            template: templateMemos
        })
        return mydataview;
    },
    dataviewMymemos_reload() {
        var that = this;
        AjaxDHX.get("/mine/dataDataviewMymemos", {})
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
                that.dataDataviewMymemos.parse(res.data);
                that.dataviewMymemos.paint();
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    dataviewMymemos_event(){
        var that = this;
        var myevents = this.dataDataviewMymemos.events;
        myevents.on("afterEditEnd", function(value){
            var id = that.dataviewMymemos.getFocus();
            AjaxDHX.post("/mine/memoEdit",{
                id: id,
                name: value,
                _token: that.getCSRF()
            }).then(function(res){
                that.dataviewMymemos_reload()
                // MessageDHX({
                //     text: res.msg,
                //     expire: 1000
                // })
            })
        });
    },
    memoSave(content){
        var that = this;
        AjaxDHX.post("/mine/memoSave",{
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
        AjaxDHX.delete("/mine/memoDelete", {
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


export{
    LayoutMinepersonal
}