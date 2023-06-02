<template>
  <html lang="zh-cn">
  <div style="display: flex; height: 100%">
    <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
  </div>
  </html>
</template>
<script>
import 'default-passive-events';
import { ajax as AjaxDHX,
    DataCollection,
    message as MessageDHX,
    TreeCollection,
    Layout as LayoutDHX,
    Toolbar as ToolbarDHX,
    Tabbar as TabbarDHX,
    Grid as GridDHX,
    awaitRedraw as AwaitRedrawDHX
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
import { marked } from "marked";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import 'highlight.js/styles/atom-one-dark.css'
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
marked.setOptions({
    renderer: new marked.Renderer(),
    highlight: function(code, lang) {
        const hljs = require('highlight.js');
        const language = hljs.getLanguage(lang) ? lang : 'bash';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-', // highlight.js css expects a top-level 'hljs' class.
    pedantic: false,
    gfm: true,
    breaks: false,
    sanitize: false,
    smartLists: true,
    smartypants: true,
    xhtml: false
});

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
            this.toolbarBrand.events.on("click", function (id, e) {
                console.log(id)
                switch(id){
                    case "gohome":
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
                    html: "<div style='font-size: 23px;cursor: pointer; font-weight: 500;' onclick=window.open('/')>在线文档帮助系统</div>"
                },
                // {
                //     id: "gohome",
                //     type: "button",
                //     value: "Go"
                // },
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
                    // {
                    //     type: "spacer",
                    // },
                    // {
                    //     type: "title",
                    //     value: "排序方式："
                    // },
                    // {
                    //     id:"criteria",
                    //     type: "selectButton",
                    //     value: "最新",
                    //     items: [
                    //         { value: "最新", id: "latest" },
                    //         { value: "点赞", id: "like" },
                    //         { value: "收藏", id: "cite" },
                    //         { value: "阅读", id: "read" },
                    //         { value: "评论", id: "comment" },
                    //     ]
                    // },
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
                        header: [{ text: "No.", align: "left" }],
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
                            return dayjs.unix(text).fromNow();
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
                that.htmlTheArticle_reload(row.id);
            });
        },
        gridArticlesResult_reload(criteria="latest", keywords=""){
            var that = this;
            AjaxDHX.get("/DiscoveryManager/GridArticlesResult/action", { criteria: criteria, keywords: keywords })
            .then(function (res) {
                that.gridArticlesResult.data.parse(res.data)
            })
        },
        htmlTheArticle_create() { },
        htmlTheArticle_event() { },
        htmlTheArticle_reload(articleid) {
            var that = this;
            that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML("")
            AjaxDHX.get("/DiscoveryManager/HtmlTheArticle/action", {
                articleid: articleid
            }).then(function (res) {
                switch (res.type) {
                    case "success":
                        var barinfo = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
                            "<tr>" +
                            "<td><i class='iconfont icon-zuozhe'></i> " + res.data.creatorrealname + "</td>" +
                            "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                            "<td><i class='iconfont icon-dianzan'></i> " + res.data.likes + "</td>" +
                            "<td><i class='iconfont icon-yinyong1'></i> " + res.data.cites + "</td>" +
                            "<td><i class='iconfont icon-pinglun'></i> " + res.data.comments + "</td>" +
                            "</tr></table></div>";
                        that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML(
                            "<div class='title'>" + marked.parse(res.data.title) + "</div>" +
                            "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                            "<div class='lookup'>" + marked.parse(res.data.content) + "</div>"
                        );

                        AwaitRedrawDHX().then(function() {
                            const blocks = document.querySelectorAll('pre code');
                            blocks.forEach((block) => {
                                hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
                                block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                                block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;

                                //插入复制功能
                                let copy = document.createElement('div')
                                copy.classList.add('hljs-copy')
                                copy.innerText = '复制'
                                //添加点击事件
                                copy.addEventListener('click', () => {
                                    let textarea = document.createElement('textarea')
                                    document.body.appendChild(textarea);
                                    textarea.setAttribute('readonly', 'readonly')
                                    textarea.value = block.innerText;
                                    textarea.select();
                                    navigator.clipboard.writeText(textarea.value)
                                    copy.innerText = '复制成功'
                                    document.body.removeChild(textarea);
                                })

                                block.style.position = "relative";
                                block.appendChild(copy)
                                //鼠标移入显示复制按钮
                                block.addEventListener('mouseout', () => {
                                    copy.innerText = '复制';
                                    copy.style.display = "none";
                                })
                                block.addEventListener('mouseover', () => {
                                    copy.style.display = "block"
                                })
                            });
                        });
                        break;
                }
            }).catch(function (err) {
                console.log(err);
            });
        },
        setViewOfArticle(articleid, keywords=""){
            var that = this;
            if(articleid != false){
                AjaxDHX.get("/DiscoveryManager/HtmlTheArticle/action", {articleid: articleid})
                .then(function(res){
                    that.datagridArticlesResult.removeAll()
                    that.datagridArticlesResult.parse([res.data])
                    that.htmlTheArticle_reload(articleid)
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
@import "../../css/markdown/default.css";
</style>

