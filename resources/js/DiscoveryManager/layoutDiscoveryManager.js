import {
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    Grid as GridDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
    DataCollection,
    TreeCollection,
    ajax as AjaxDHX,
    message as MessageDHX,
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

var LayoutDiscoveryManager = ({
    // 0
    layoutDiscoveryManager: null,
    // 1
    // 1.1 tabbarRanks1
    tabbarRanks1: null,
    // 1.1.1
    layoutArticlesLatest: null,
    // 1.1.1.1
    gridArticlesLatest: null,
    datagridArticlesLatest: new DataCollection(),
    // 1.1.2
    layoutArticlesSearch: null,
    // 1.1.2.1
    toolbarArticlesSearch: null,
    datatoolbarArticlesSearch: new TreeCollection(),
    // 1.1.2.2
    gridArticlesResult: null,
    datagridArticlesResult: new DataCollection(),
    // 1.2 tabbarRanks2
    // 1.2.1
    layoutArticlesRead: null,
    // 1.2.1.1
    gridArticlesRead: null,
    datagridArticlesRead: new DataCollection(),
    // 1.2.2
    layoutArticlesLiked: null,
    // 1.2.2.1
    gridArticlesLiked: null,
    datagridArticlesLiked: new DataCollection(),
    // 1.2.3
    layoutArticlesCited: null,
    // 1.2.3.1
    gridArticlesCited: null,
    datagridArticlesCited: new DataCollection(),

    // 2
    // 2.1 htmlTheArticle
    // 2.2
    sidebarTheArticle: null,
    init() {
        this.layoutDiscoveryManager = this.layoutDiscoveryManager_create();
        this.layoutDiscoveryManager_event();
        this.layoutDiscoveryManager_reload();
        return this.layoutDiscoveryManager;
    },
    // 0
    layoutDiscoveryManager_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    width: "40%",
                    header: "排行榜单",
                    resizable: true,
                    collapsable: true,
                    rows: [
                        {
                            id: "tabbarRanks1",
                            resizable: true,
                        },
                        {
                            id: "tabbarRanks2",
                            height: "46%",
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
                        {
                            id: "sidebarTheArticle",
                            width: "content",
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutDiscoveryManager_event() {

    },
    layoutDiscoveryManager_reload() {
        // 1.1 tabbarRanks1
        this.tabbarRanks1 = this.tabbarRanks1_create();
        this.tabbarRanks1_event();
        this.tabbarRanks1_reload();
        this.layoutDiscoveryManager
            .getCell("tabbarRanks1")
            .attach(this.tabbarRanks1);
        // 1.2 tabbarRanks2
        this.tabbarRanks2 = this.tabbarRanks2_create();
        this.tabbarRanks2_event();
        this.tabbarRanks2_reload();
        this.layoutDiscoveryManager
            .getCell("tabbarRanks2")
            .attach(this.tabbarRanks2);
        // 2.2 sidebarTheArticle
        this.sidebarTheArticle = this.sidebarTheArticle_create();
        this.sidebarTheArticle_event();
        this.layoutDiscoveryManager
            .getCell("sidebarTheArticle")
            .attach(this.sidebarTheArticle);
    },
    // 1
    // 1.1
    tabbarRanks1_create() {
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            activeTab: "layoutArticlesLatest",
            views: [
                { id: "layoutArticlesLatest", tab: "最新文章" },
                { id: "layoutArticlesSearch", tab: "搜索" },
            ]
        });
        return mytabbar;
    },
    tabbarRanks1_event() {
        // var that = this;
        // var myevents = this.tabbarRanks1.events;
        // myevents.on("change", function(id, prev){
        //     if(id=="layoutArticlesSearch"){
        //         that.layoutArticlesSearch_reload()
        //     }else{
        //         that.layoutArticlesLatest_reload()
        //     }
        // });
    },
    tabbarRanks1_reload() {
        // 1.1.1 layoutArticlesLatest
        this.layoutArticlesLatest = this.layoutArticlesLatest_create()
        this.layoutArticlesLatest_event()
        this.layoutArticlesLatest_reload()
        this.tabbarRanks1
            .getCell("layoutArticlesLatest")
            .attach(this.layoutArticlesLatest)
        // 1.1.2 layoutArticlesSearch
        this.layoutArticlesSearch = this.layoutArticlesSearch_create()
        this.layoutArticlesSearch_event()
        this.layoutArticlesSearch_reload()
        this.tabbarRanks1
            .getCell("layoutArticlesSearch")
            .attach(this.layoutArticlesSearch)
    },
    // 1.1.1
    layoutArticlesLatest_create() {
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "gridArticlesLatest",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesLatest_event() {

    },
    layoutArticlesLatest_reload() {
        // 1.1.1.1 gridArticlesLatest
        this.gridArticlesLatest = this.gridArticlesLatest_create()
        this.gridArticlesLatest_event()
        this.gridArticlesLatest_reload()
        this.layoutArticlesLatest
            .getCell("gridArticlesLatest")
            .attach(this.gridArticlesLatest);
    },
    // 1.1.1.1
    gridArticlesLatest_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesLatest,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticlesLatest.getIndex(row.id) + 1;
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
    gridArticlesLatest_event() {
        var that = this;
        var myevents = this.gridArticlesLatest.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesLatest.selection.setCell(row);
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id)
            that.cancelOtherSelect(that.gridArticlesLatest)
        });
    },
    gridArticlesLatest_reload() {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridArticlesLatest/action").then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticlesLatest.data.parse(res.data);
                    that.selectDefaultRows_gridArticlesLatest();
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
    },
    getSelectedIds_gridArticlesLatest() {
        return Helpers.getSelectedIds_grid(this.gridArticlesLatest);
    },
    selectDefaultRows_gridArticlesLatest() {
        Helpers.selectDefaultRows_grid(this.gridArticlesLatest, this.datagridArticlesLatest);
    },
    // 1.1.2
    layoutArticlesSearch_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "toolbarArticlesSearch",
                    height: "content",
                },
                {
                    id: "gridArticlesResult",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesSearch_event() {

    },
    layoutArticlesSearch_reload() {
        // 1.1.2.1 toolbarArticlesSearch
        this.toolbarArticlesSearch = this.toolbarArticlesSearch_create();
        this.toolbarArticlesSearch_event();
        this.toolbarArticlesSearch_reload();
        this.layoutArticlesSearch
            .getCell("toolbarArticlesSearch")
            .attach(this.toolbarArticlesSearch);
        // 1.1.2.2 gridArticlesResult
        this.gridArticlesResult = this.gridArticlesResult_create();
        this.gridArticlesResult_event();
        this.gridArticlesResult_reload('latest', '');
        this.layoutArticlesSearch
            .getCell("gridArticlesResult")
            .attach(this.gridArticlesResult);
    },
    // 1.1.2.1
    toolbarArticlesSearch_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: this.datatoolbarArticlesSearch,
        });
        return mytoolbar;
    },
    toolbarArticlesSearch_event() {
        var that = this;
        var myevents = this.toolbarArticlesSearch.events;
        myevents.on("inputChange", function (id, newvalue) {
            if (id == "search") {
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                var dict = new Map([["最新", "latest"], ["点赞", "like"],
                ["收藏", "cite"], ["阅读", "read"], ["评论", "comment"]])
                var criteria = dict.get(that.toolbarArticlesSearch.getState().criteria)
                that.gridArticlesResult_reload(criteria, keywords);
            }
        });
        myevents.on("click", function (id) {
            if (id == "clear") {
                this.setState({ search: "" });
                that.gridArticlesResult_reload(criteria, keywords);
            }
            if (id == "latest" || id == "like" || id == "cite" || id == "read" || id == "comment") {
                var criteria = id;
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                that.gridArticlesResult_reload(criteria, keywords);
            }
        });
    },
    toolbarArticlesSearch_reload() {
        var mydata = [
            {
                id: "search",
                type: "input",
                icon: "dxi dxi-magnify",
                placeholder: "请输入关键字",
                tooltip: "通过关键字筛选"
            },
            {
                id: "clear",
                icon: "iconfont icon-qingchu",
                value: "清除"
            },
            {
                type: "spacer",
            },
            {
                type: "title",
                icon: "<i id='myalbum_detail', class='dxi dxi-view-sequential'></i>",
                value: ""
            },
            {
                id: "criteria",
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
        ];
        this.datatoolbarArticlesSearch.parse(mydata);
    },
    // 1.1.2.2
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
    gridArticlesResult_event() {
        var that = this;
        var myevents = this.gridArticlesResult.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesResult.selection.setCell(row);
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id)
            that.cancelOtherSelect(that.gridArticlesResult)
        });
    },
    gridArticlesResult_reload(criteria, keywords) {
        // 默认为加载最新的，无关键字
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridArticlesResult/action", { criteria: criteria, keywords: keywords })
            .then(function (res) {
                that.gridArticlesResult.data.parse(res.data)
            })
        // var lazyDataProxy = new LazyDataProxy("/articles", {
        //     from: 0,
        //     limit: 30,
        //     prepare: 5,
        //     delay: 150,
        // });
        // that.gridArticlesResult.data.load(lazyDataProxy);
    },
    getSelectedIds_gridArticlesResult() {
        return Helpers.getSelectedIds_grid(this.gridArticlesResult);
    },
    selectDefaultRows_gridArticlesResult() {
        Helpers.selectDefaultRows_grid(this.gridArticlesResult);
    },
    // 1.2
    tabbarRanks2_create() {
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            activeTab: "layoutArticlesRead",
            views: [
                { id: "layoutArticlesRead", tab: "最多阅读" },
                { id: "layoutArticlesLiked", tab: "最多点赞" },
                { id: "layoutArticlesCited", tab: "最多引用" },
            ]
        });
        return mytabbar;
    },
    tabbarRanks2_event() {
        // var that = this;
        // var myevents = this.tabbarRanks2.events;
        // myevents.on("change", function(id, prev){
        //     if(id=="layoutArticlesLiked"){
        //         that.layoutArticlesLiked_reload()
        //     }else if(id=="layoutArticlesCited"){
        //         that.layoutArticlesCited_reload()
        //     }else{
        //         that.layoutArticlesRead_reload()
        //     }
        // });
    },
    tabbarRanks2_reload() {
        // layoutArticlesRead
        this.layoutArticlesRead = this.layoutArticlesRead_create()
        this.layoutArticlesRead_event()
        this.layoutArticlesRead_reload()
        this.tabbarRanks2.getCell("layoutArticlesRead").attach(this.layoutArticlesRead)
        // layoutArticlesLiked
        this.layoutArticlesLiked = this.layoutArticlesLiked_create()
        this.layoutArticlesLiked_event()
        this.layoutArticlesLiked_reload()
        this.tabbarRanks2.getCell("layoutArticlesLiked").attach(this.layoutArticlesLiked)
        // layoutArticlesCited
        this.layoutArticlesCited = this.layoutArticlesCited_create()
        this.layoutArticlesCited_event()
        this.layoutArticlesCited_reload()
        this.tabbarRanks2.getCell("layoutArticlesCited").attach(this.layoutArticlesCited)
    },
    // 1.2.1
    layoutArticlesRead_create() {
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "gridArticlesRead",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesRead_event() {

    },
    layoutArticlesRead_reload() {
        // gridArticlesRead
        this.gridArticlesRead = this.gridArticlesRead_create()
        this.gridArticlesRead_event()
        this.gridArticlesRead_reload()
        this.layoutArticlesRead.getCell("gridArticlesRead").attach(this.gridArticlesRead);
    },
    // 1.2.1.1
    gridArticlesRead_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesRead,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticlesRead.getIndex(row.id) + 1;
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
    gridArticlesRead_reload() {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridArticlesRead/action").then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticlesRead.data.parse(res.data)
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
    },
    gridArticlesRead_event() {
        var that = this;
        var myevents = this.gridArticlesRead.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesRead.selection.setCell(row);
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id)
            that.cancelOtherSelect(that.gridArticlesRead)
        });
    },
    getSelectedIds_gridArticlesRead() {
        return Helpers.getSelectedIds_grid(this.gridArticlesRead);
    },
    // 1.2.2
    layoutArticlesLiked_create() {
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            width: "content",
            rows: [
                {
                    id: "gridArticlesLiked",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesLiked_event() {

    },
    layoutArticlesLiked_reload() {
        // gridArticlesLiked
        this.gridArticlesLiked = this.gridArticlesLiked_create()
        this.gridArticlesLiked_event()
        this.gridArticlesLiked_reload()
        this.layoutArticlesLiked.getCell("gridArticlesLiked").attach(this.gridArticlesLiked);
    },
    // 1.2.2.1
    gridArticlesLiked_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesLiked,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticlesLiked.getIndex(row.id) + 1;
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
    gridArticlesLiked_reload() {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridArticlesLiked/action").then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticlesLiked.data.parse(res.data)
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
    },
    gridArticlesLiked_event() {
        var that = this;
        var myevents = this.gridArticlesLiked.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesLiked.selection.setCell(row);
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id)
            that.cancelOtherSelect(that.gridArticlesLiked)
        });
    },
    getSelectedIds_gridArticlesLiked() {
        return Helpers.getSelectedIds_grid(this.gridArticlesLiked);
    },
    // 1.2.3
    layoutArticlesCited_create() {
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "gridArticlesCited",
                }
            ]
        });
        return mylayout;
    },
    layoutArticlesCited_event() {

    },
    layoutArticlesCited_reload() {
        // gridArticlesCited
        this.gridArticlesCited = this.gridArticlesCited_create()
        this.gridArticlesCited_event()
        this.gridArticlesCited_reload()
        this.layoutArticlesCited.getCell("gridArticlesCited").attach(this.gridArticlesCited);
    },
    // 1.2.3.1
    gridArticlesCited_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticlesCited,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticlesCited.getIndex(row.id) + 1;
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
    gridArticlesCited_reload() {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridArticlesCited/action").then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticlesCited.data.parse(res.data)
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
    },
    gridArticlesCited_event() {
        var that = this;
        var myevents = this.gridArticlesCited.events;
        myevents.on("cellClick", function (row) {
            that.gridArticlesCited.selection.setCell(row);
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id)
            that.cancelOtherSelect(that.gridArticlesCited)
        });
    },
    getSelectedIds_gridArticlesCited() {
        return Helpers.getSelectedIds_grid(this.gridArticlesCited);
    },
    // 2
    // 2.1
    htmlTheArticle_create() { },
    htmlTheArticle_event() { },
    htmlTheArticle_reload(articleid) {
        var that = this;
        that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML("")
        this.sidebarTheArticle.data.getItem('articleid').value = articleid;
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

                    setTimeout(function(){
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
                    } , 10 );

                    break;
            }
        }).catch(function (err) {
            console.log(err);
        });
    },
    // 2.2
    sidebarTheArticle_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
            collapsed: true,
            data: [
                {
                    // 暂存此时打开的文章
                    id: "articleid",
                    value: ""
                },
                {
                    id: "articleLike",
                    value: "点赞",
                    icon: "iconfont icon-dianzan"
                },
                {
                    id: "articleFavorite",
                    value: "收藏",
                    icon: "iconfont icon-shoucang"
                },
                {
                    id: "articleShare",
                    value: "分享",
                    icon: "iconfont icon-fenxiang"
                },
                {
                    id: "articleComment",
                    value: "评论",
                    icon: "iconfont icon-pinglun"
                },
                {
                    id: "articleModify",
                    value: "修改",
                    icon: "iconfont icon-xiugai"
                },
                {
                    type: "spacer"
                },
                {
                    id: "articleDownload",
                    value: "下载",
                    icon: "iconfont icon-xiazai2"
                }
            ]
        });
        mysidebar.hide("articleid")
        return mysidebar;
    },
    sidebarTheArticle_event() {
        var that = this;
        var myevents = this.sidebarTheArticle.events;
        myevents.on("click", function (id) {
            switch (id) { //todo
                case "articleLike":
                    that.sidebarTheArticle.data.getItem(id).icon =
                        (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-dianzan") ?
                            "iconfont icon-dianzan1" : "iconfont icon-dianzan"
                    that.sidebarTheArticle.data.getItem(id).value =
                        (that.sidebarTheArticle.data.getItem(id).value == "点赞") ?
                            "取消点赞" : "点赞"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleLike", { articleid: that.sidebarTheArticle.data.getItem('articleid').value, _token: that.getCSRF() })
                        .then(function (res) {
                            if (res.data == 1) {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan1"
                                that.sidebarTheArticle.paint();
                            } else {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-dianzan"
                                that.sidebarTheArticle.paint();
                            }
                        })
                    break;
                // case "articleReward":
                //     if(that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-toubi"){
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi1"
                //     }else{
                //         that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-toubi"
                //     }
                //     that.sidebarTheArticle.paint();
                //     break;
                case "articleFavorite":
                    that.sidebarTheArticle.data.getItem(id).icon =
                        (that.sidebarTheArticle.data.getItem(id).icon == "iconfont icon-shoucang") ?
                            "iconfont icon-shoucang1" : "iconfont icon-shoucang"
                    that.sidebarTheArticle.data.getItem(id).value =
                        (that.sidebarTheArticle.data.getItem(id).value == "收藏") ?
                            "取消收藏" : "收藏"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleFavorite", { articleid: that.sidebarTheArticle.data.getItem('articleid').value, _token: that.getCSRF() })
                        .then(function (res) {
                            if (res.data == 1) {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang1"
                                that.sidebarTheArticle.paint();
                            } else {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang"
                                that.sidebarTheArticle.paint();
                            }
                        })
                    break;
                case "articleShare":
                    var articleURL = window.location.origin + "/view/article/" + that.sidebarTheArticle.data.getItem('articleid').value;
                    navigator.clipboard.writeText(articleURL)
                    .then(function () {
                        MessageDHX({
                            text: "分享链接已复制",
                            expire: 2000,
                        });
                    })
                    break;
                case "articleComment":
                    break;
                case "articleModify":
                    var articleid = that.sidebarTheArticle.data.getItem("articleid").value
                    that.windowArticleModify_reload(articleid)
                    break;
                case "articleDownload":
                    break;
            }
        });
    },
    sidebarTheArticle_reload(articleid) {
        var that = this;
        that.sidebarTheArticle.data.getItem("articleid").value = articleid;
        AjaxDHX.get("/articleProperties", { articleid: articleid })
        .then(function (res) {
            if (res.data['isLike'] == 1) {
                that.sidebarTheArticle.data.getItem("articleLike").icon = "iconfont icon-dianzan1"
                that.sidebarTheArticle.data.getItem("articleLike").value = "取消点赞"
            } else {
                that.sidebarTheArticle.data.getItem("articleLike").icon = "iconfont icon-dianzan"
                that.sidebarTheArticle.data.getItem("articleLike").value = "点赞"
            }
            if (res.data['isFavorite'] == 1) {
                that.sidebarTheArticle.data.getItem("articleFavorite").icon = "iconfont icon-shoucang1"
            } else {
                that.sidebarTheArticle.data.getItem("articleFavorite").icon = "iconfont icon-shoucang"
            }
            if (res.data['isMine'] == 1) {
                that.sidebarTheArticle.show("articleModify")
            } else {
                that.sidebarTheArticle.hide("articleModify")
            }
            that.sidebarTheArticle.paint();
        })
    },
    windowArticleModify_create(){

    },
    windowArticleModify_event(){

    },
    windowArticleModify_reload(articleid){

    },
    cancelOtherSelect(object) {
        var objectList = [this.gridArticlesLatest, this.gridArticlesResult, this.gridArticlesRead, this.gridArticlesLiked, this.gridArticlesCited];
        objectList.forEach(element => {
            if (element != object) {
                if (element.selection.getCell() != undefined) {
                    element.selection.removeCell()
                }
            }
        });
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutDiscoveryManager = LayoutDiscoveryManager.init();

export {
    layoutDiscoveryManager
}
