<template>
  <html lang="zh-cn">
  <div style="display: flex; height: 100%">
    <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
  </div>
  </html>
</template>
<script>
import 'default-passive-events';
import { ajax as AjaxDHX, DataCollection, message as MessageDHX, TreeCollection } from "dhx-suite-package";
import { Layout as LayoutDHX, Toolbar as ToolbarDHX, Tabbar as TabbarDHX, Grid as GridDHX} from "dhx-suite-package";
import { marked } from "marked";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

export default {
    name: "layoutTopcontainer",
    data: () => ({
        // 0
        layoutTopcontainer: null,
        // 1
        toolbarBrand: null,
        datatoolbarBrand: new TreeCollection(),
        // 2
        layoutDiscoveryManager: null,
        // 2.1
        toolbarArticlesSearch: null,
        // 2.2
        gridArticlesResult: null,
        datagridArticlesResult: new DataCollection(),
    }),
    mounted() {
        this.init()
    },
    methods: {
        init(){
            // layoutTopcontainer
            this.layoutTopcontainer = this.layoutTopcontainer_create(this.$refs.reflayoutTopcontainer);
            this.layoutTopcontainer_event();
            this.layoutTopcontainer_reload();
            this.setViewOfArticle(globalArticleid)
        },
        layoutTopcontainer_create(ref) {
            var mylayout = new LayoutDHX(ref, {
                type: "line",
                rows:[
                    {
                        id: "toolbarBrand",
                        height: "content"
                    },
                    {
                        id: "layoutDiscoveryManager",
                    },
                ]
            });
            return mylayout;
        },
        layoutTopcontainer_event() {

        },
        layoutTopcontainer_reload() {
            // toolbarBrand
            this.toolbarBrand = this.toolbarBrand_create();
            this.toolbarBrand_event();
            this.toolbarBrand_reload();
            this.layoutTopcontainer.getCell("toolbarBrand").attach(this.toolbarBrand);
            // layoutDiscoveryManager
            this.layoutDiscoveryManager = this.layoutDiscoveryManager_create();
            this.layoutDiscoveryManager_event();
            this.layoutDiscoveryManager_reload();
            this.layoutTopcontainer.getCell("layoutDiscoveryManager").attach(this.layoutDiscoveryManager);
        },
        toolbarBrand_create() {
            var mytoolbar = new ToolbarDHX(null, {
                data: this.datatoolbarBrand,
            });
            return mytoolbar;
        },
        toolbarBrand_event() {
            var that = this;
            var myevents = this.toolbarBrand.events;
            myevents.on("click", function (id, e) {
                        console.log("asd")
                switch(id){
                    case "docs":
                        console.log("asd")
                        window.open("/")
                        break;
                }
            });
        },
        toolbarBrand_reload() {
            var that = this;
            var mydata = [
                {
                    type: "title",
                },
                {
                    id: "docs",
                    type: "title",
                    html: "<div style='font-size: 23px;cursor: pointer; font-weight: 500;'>在线文档帮助系统</div>"
                },
                {
                    type: "spacer",
                },
            ];
            this.datatoolbarBrand.parse(mydata);
        },
        layoutDiscoveryManager_create(){
            var mylayout = new LayoutDHX(null, {
                type: "line",
                cols: [
                    {
                        width: "40%",
                        header: "概览",
                        resizable: true,
                        collapsable: true,
                        rows: [
                            {
                                id: "layoutArticlesSearch",
                                resizable: true,
                            }
                        ]
                    },
                    {
                        resizable: true,
                        cols: [
                            {
                                id: "htmlTheArticle",
                                padding: 20,
                            },
                        ]
                    }
                ]
            });
            return mylayout;
        },
        layoutDiscoveryManager_event(){

        },
        layoutDiscoveryManager_reload(){
            // layoutArticlesSearch
            this.layoutArticlesSearch = this.layoutArticlesSearch_create()
            this.layoutArticlesSearch_event()
            this.layoutArticlesSearch_reload()
            this.layoutDiscoveryManager.getCell("layoutArticlesSearch").attach(this.layoutArticlesSearch)
        },
        layoutArticlesSearch_create(){
            var mylayout = new LayoutDHX(null, {
                type: "line",
                rows:[
                    {
                        type: "line",
                        height: "content",
                        id: "toolbarArticlesSearch"
                    },
                    {
                        id: "gridArticlesResult"
                    }
                ]
            });
            return mylayout;
        },
        layoutArticlesSearch_event(){

        },
        layoutArticlesSearch_reload(){
            // toolbarArticlesSearch
            this.toolbarArticlesSearch = this.toolbarArticlesSearch_create()
            this.toolbarArticlesSearch_event()
            this.toolbarArticlesSearch_reload()
            this.layoutArticlesSearch.getCell("toolbarArticlesSearch").attach(this.toolbarArticlesSearch)
            // gridArticlesResult
            this.gridArticlesResult = this.gridArticlesResult_create()
            this.gridArticlesResult_event()
            this.layoutArticlesSearch.getCell("gridArticlesResult").attach(this.gridArticlesResult)
        },
        toolbarArticlesSearch_create() {
            var mytoolbar = new ToolbarDHX(null, {
                data: [
                    {
                        id:"search",
                        type: "input",
                        icon: "dxi dxi-magnify",
                        placeholder:"请输入关键字",
                        tooltip: "通过关键字筛选"
                    },
                    {
                        id:"clear",
                        icon: "iconfont icon-qingchu",
                        value:"清除"
                    },
                    {
                        type: "spacer",
                    },
                    {
                        type: "title",
                        value: "排序方式："
                    },
                    {
                        id:"criteria",
                        type: "selectButton",
                        value: "最新",
                        items: [
                            { value: "最新", id: "latest" },
                            { value: "点赞", id: "like" },
                            { value: "收藏", id: "cite" },
                            { value: "阅读", id: "read" },
                            { value: "评论", id: "comment" },
                        ]
                    },
                ],
            });
            return mytoolbar;
        },
        toolbarArticlesSearch_event() {
            var that = this;
            var myevents = this.toolbarArticlesSearch.events;
            myevents.on("inputChange",function(id, newvalue){
                if(id=="search"){
                    var keywords = document.querySelector("[data-dhx-id=search]").value;
                    var dict = new Map([["最新", "latest"], ["点赞", "like"],
                    ["收藏", "cite"], ["阅读", "read"], ["评论", "comment"]])
                    var criteria = dict.get(that.toolbarArticlesSearch.getState().criteria)
                    that.gridArticlesResult_reload(criteria, keywords);
                }
            });
            myevents.on("click",function(id){
                if(id=="clear"){
                    this.setState({search:""});
                }
                if( id=="latest"|| id=="like"|| id=="cite"|| id=="read"|| id=="comment"){
                    var criteria = id;
                    var keywords = document.querySelector("[data-dhx-id=search]").value;
                    // that.gridArticlesResult.data.removeAll()
                    that.gridArticlesResult_reload(criteria, keywords);
                }
            });
        },
        toolbarArticlesSearch_reload() {

        },
        gridArticlesResult_create() {
            var that = this;
            var mygrid = new GridDHX(null, {
                selection: "row",
                keyNavigation: true,
                data: this.datagridArticlesResult,
                height: 40,
                headerRowHeight: 40,
                columns: [
                    {
                        width: 30,
                        id: "cntr",
                        noHeader: true,
                        header: [{text: "No.", align: "left"}],
                        align: "center",
                        sortable: false,
                        template: function (text, row, col) {
                            return that.datagridArticlesResult.getIndex(row.id) + 1;
                        },
                    },
                    {
                        autoWidth: true,
                        id: "title",
                        header: [{ text: "标题", align: "left" }],
                        align: "left",
                    },
                    {
                        width: 100,
                        id: "createtime",
                        header: [{ text: "发布于", align: "center" }],
                        align: "center",
                        template: function (text, row, col) {
                            return that.getDateFromNow(row.createtime);
                        },
                    },
                ],
            });
            mygrid.scrollView.config.enable = true;
            mygrid.scrollView.config.autoHide = false;
            return mygrid;
        },
        gridArticlesResult_event(){
            var that = this;
            var myevents = this.gridArticlesResult.events;
            myevents.on("cellClick", function (row) {
                that.gridArticlesResult.selection.setCell(row);
                that.reloadDetail(that.layoutDiscoveryManager, row.id);
            });
        },
        gridArticlesResult_reload(criteria="latest", keywords=""){
            var that = this;
            AjaxDHX.get("/articles", {criteria: criteria, keywords: keywords})
            .then(function(res){
                that.gridArticlesResult.data.parse(res.data)
            })
        },
        reloadDetail(object, id) {
            var that = this;
            object.getCell("htmlTheArticle").attachHTML("");
            this.uniqueArticleid = id; // 全局变量，暂存此时打开的文章id
            var articleid = id;
            var title = "";
            var content = "";
            var fullHtml = "";
            AjaxDHX.get("/article", {articleid: articleid})
            .then(function (res) {
                title = res.data["title"]
                content = res.data["content"]
                let description = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
                "<tr>" +
                "<td><i class='iconfont icon-zuozhe'></i> " + res.data['author'] + "</td>" +
                "<td><i class='iconfont icon-shijian'></i> " + that.getDateFromNow(res.data["createtime"]) + "</td>" +
                "<td><i class='iconfont icon-dianzan'></i> " + res.data['likeNum'] + "</td>" +
                "<td><i class='iconfont icon-yinyong1'></i> " + res.data['citeNum'] + "</td>" +
                "<td><i class='iconfont icon-pinglun'></i> " + res.data['commentNum'] + "</td>" +
                "</tr></table></div>";
                fullHtml = fullHtml + "<div class='title'>" + marked.parse(title) + "</div>" +
                "<div class='description'>" + marked.parse(description) + "</div>" +
                "<div class='lookup'>" + marked.parse(content) + "</div>"
                object.getCell("htmlTheArticle").attachHTML(fullHtml)
            })
            .catch(function (err) {
                console.log(err);
            });
        },
        setViewOfArticle(articleid, keywords=""){
            var that = this;
            if(articleid != false){
                AjaxDHX.get("/article", {articleid: articleid})
                .then(function(res){
                    that.datagridArticlesResult.removeAll()
                    that.datagridArticlesResult.parse([res.data])
                    that.reloadDetail(that.layoutDiscoveryManager, articleid)
                })
            }else{
                this.gridArticlesResult_reload("latest", keywords)
            }
        },
        getDateFromNow(dateUTC) {
            return dayjs(dateUTC).fromNow();
        },
    },
    beforeDestroy() {
    },

};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
@import "dhx-suite-package/codebase/suite.min.css";
@import "//at.alicdn.com/t/font_2948614_okapnap7pfb.css"; /* 我 */
@import "../../css/app.css";
@import "../../css/markdown/default.css"
</style>

