import {
    Layout as LayoutDHX,
    Tabbar as TabbarDHX,
    Grid as GridDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
    Popup as PopupDHX,
    DataView as DataViewDHX,
    Form as FormDHX,
    confirm as ConfirmDHX,
    DataCollection,
    TreeCollection,
    ajax as AjaxDHX,
    message as MessageDHX,
    awaitRedraw as AwaitRedrawDHX,
    Pagination as PaginationDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
import { marked } from "marked";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { windowArticleModify, LayoutMineModify } from "../MineManager/layoutMineSubmit";
import "dayjs/locale/zh-cn";
import 'highlight.js/styles/atom-one-dark.css'
import { valuesIn } from "lodash";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
const hljs = require('highlight.js');

marked.setOptions({
    renderer: new marked.Renderer(),
    highlight: function (code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'bash';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-', // highlight.js css expects a top-level 'hljs' class.
    pedantic: false,
    gfm: true,
    breaks: true,
    smartLists: true,
    smartypants: true,
});

function templateComments(item) {
    let template = "<div class='comment'><div class='comment-creator'>" + item.creator + "</div>" +
        "<span class='comment-content'>" + item.content + "</span>" +
        "<div class='comment-info'><span class='comment-time'>" + dayjs.unix(item.createtime).fromNow() + "</span>";
    if (item.reply_count > 0) {
        template += "<span class='comment-nreplies' commentid=" + item.id + ">" + item.reply_count + "条回复>></span>";
    }
    template += "<span class='comment-button-right'>";
    if (item.isMine == 1) {
        template += "<span class='comment-delete' commentid=" + item.id + ">删除</span>"
    }
    template += "<span class='comment-reply' commentid=" + item.id + " creator=" + item.creator + ">回复</span></span>" + "</div>" +
        "</div>";
    // 回复————子评论
    // template += "<div class='reply'><div class='comment-creator'>" + item.reply.creator + "</div>" +
    // "<span class='comment-content'>" + item.reply.content + "</span>" +
    // "<div class='comment-info'><span class='comment-time'>" + dayjs.unix(item.reply.createtime).fromNow() + "</span>";
    // if(item.reply.reply_count > 0){
    //     template += "<span class='comment-nreplies' commentid="+ item.reply.id +">" + item.reply.reply_count + "条回复>></span>";
    // }
    // template += "<span class='comment-button-right'>";
    // if(item.reply.isMine == 1){
    //     template += "<span class='comment-delete' commentid="+ item.reply.id +">删除</span>"
    // }
    // template += "<span class='comment-reply' commentid="+ item.reply.id +">回复</span></span>" + "</div>" +
    // "</div>";
    return template;
}

var LayoutDiscoveryManager = ({
    // 0
    layoutDiscoveryManager: null,
    // 1
    // 1.1 tabbarRanks
    tabbarRanks: null,

    //页面调整后新的模块在这，之后在调整
    toolbarDiscovery: null,
    layoutBrowse: null,
    datatoolbarDiscovery: new TreeCollection(),
    gridArticles: null,
    datagridArticles: new DataCollection(),
    paginationArticles: null,
    
    // 1.1.1
    layoutArticlesLatest: null,
    // 1.1.1.1
    gridArticlesLatest: null,
    datagridArticlesLatest: new DataCollection(),
    // 1.1.2
    layoutArticlesRead: null,
    // 1.1.2.1
    gridArticlesRead: null,
    datagridArticlesRead: new DataCollection(),
    // 1.2.3
    layoutArticlesLiked: null,
    // 1.2.3.1
    gridArticlesLiked: null,
    datagridArticlesLiked: new DataCollection(),
    // 1.2.4
    layoutArticlesCited: null,
    // 1.2.4.1
    gridArticlesCited: null,
    datagridArticlesCited: new DataCollection(),
    // 1.1.5
    layoutArticlesSearch: null,
    // 1.1.5.1
    toolbarArticlesSearch: null,
    datatoolbarArticlesSearch: new TreeCollection(),
    // 1.1.5.2
    gridArticlesResult: null,
    datagridArticlesResult: new DataCollection(),
    
    popupAlbumArticle: null,
    layoutAlbumArticle: null,

    gridAlbumArticle:null,
    datagridAlbumArticle: new DataCollection(),
    // 2
    // 2.1 htmlTheArticle
    // 2.2
    sidebarTheArticle: null,
    popupArticleComment: null,
    layoutArticleComment: null,
    dataviewArticleComment: null,
    dataDataviewArticleComment: new DataCollection(),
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
            //css: "dhx_layout-cell--no-border_bottom",
            cols: [
                {
                    width: "40%",
                    //header: "浏览",
                    id: "layoutBrowse",
                    resizable: true,
                    collapsable: false,
                },
                // {
                //     width: "40%",
                //     header: "排行榜单",
                //     id: "tabbarRanks",
                //     resizable: true,
                //     collapsable: true,
                // },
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
        // 1.1 tabbarRanks
        this.layoutBrowse = this.layoutBrowse_create();
        this.layoutBrowse_event();
        this.layoutBrowse_reload();
        this.layoutDiscoveryManager
            .getCell("layoutBrowse")
            .attach(this.layoutBrowse);
        // this.tabbarRanks = this.tabbarRanks_create();
        // this.tabbarRanks_event();
        // this.tabbarRanks_reload();
        // this.layoutDiscoveryManager
        //     .getCell("tabbarRanks")
        //     .attach(this.tabbarRanks);
        // 2.2 sidebarTheArticle
        this.sidebarTheArticle = this.sidebarTheArticle_create();
        this.sidebarTheArticle_event();
        this.popupArticleComment = this.popupArticleComment_create()
        this.popupArticleComment_event()
        this.popupArticleComment_reload()
        this.layoutArticleComment = this.layoutArticleComment_create()
        this.layoutArticleComment_event()
        this.layoutArticleComment_reload()
        this.popupArticleComment.attach(this.layoutArticleComment)
        this.toolbarArticleComment = this.toolbarArticleComment_create()
        this.toolbarArticleComment_reload()
        this.toolbarArticleComment_event()
        this.layoutArticleComment.getCell('toolbarArticleComment').attach(this.toolbarArticleComment)
        this.dataviewArticleComment = this.dataviewArticleComment_create()
        this.dataviewArticleComment_event()
        this.layoutArticleComment.getCell('dataviewArticleComment').attach(this.dataviewArticleComment)
        this.formArticleComment = this.formArticleComment_create()
        this.formArticleComment_event()
        this.formArticleComment_reload()
        this.layoutArticleComment.getCell('formArticleComment').attach(this.formArticleComment)
        this.layoutDiscoveryManager
            .getCell("sidebarTheArticle")
            .attach(this.sidebarTheArticle);
    },
    // 1
    // 1.1
    layoutBrowse_create() {
        var mylayout = new LayoutDHX(null, {
            rows: [
                {
                    id: "toolbarDiscovery",
                    height: "content",
                },
                {
                    id: "gridArticles"
                },
                {
                    id: "paginationArticles"
                }
            ]
        })
        return mylayout;
    },
    layoutBrowse_event() {

    },
    layoutBrowse_reload() {
        this.toolbarDiscovery = this.toolbarDiscovery_create();
        this.toolbarDiscovery_event();
        this.toolbarDiscovery_reload();
        this.layoutBrowse
            .getCell('toolbarDiscovery')
            .attach(this.toolbarDiscovery);
        this.gridArticles = this.gridArticles_create();
        this.gridArticles_event();
        this.gridArticles_reload('latest', '');
        this.layoutBrowse
            .getCell("gridArticles")
            .attach(this.gridArticles);
        this.paginationArticles = this.paginationArticles_create();
        this.paginationArticles_event();
        this.paginationArticles_reload();
        this.layoutBrowse
            .getCell("paginationArticles")
            .attach(this.paginationArticles);

    },
    toolbarDiscovery_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: this.datatoolbarDiscovery,
        });
        return mytoolbar;
    },
    toolbarDiscovery_event() {
        var that = this;
        var myevents = that.toolbarDiscovery.events;
        myevents.on("inputChange", function (id, newvalue) {
            if (id == "search") {
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                var dict = new Map([["最新", "latest"], ["点赞", "like"],
                ["收藏", "cite"], ["阅读", "read"], ["评论", "comment"]])
                var criteria = dict.get(that.toolbarDiscovery.getState().criteria)
                that.gridArticles_reload(criteria, keywords);
            }
        });
        myevents.on("click", function (id) {
            if (id == "clear") {
                this.setState({ search: "" });
                that.gridArticles_reload(criteria, keywords);
            }
            if (id == "latest" || id == "like" || id == "cite" || id == "read" || id == "comment") {
                var criteria = id;
                var keywords = document.querySelector("[data-dhx-id=search]").value;
                that.gridArticles_reload(criteria, keywords);
            }
            if(id == "collapse") {
                that.layoutDiscoveryManager
                    .getCell("layoutBrowse")
                    .collapse();
                //this.layoutBrowse.add()
            }
        });
    },
    toolbarDiscovery_reload() {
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
            {
                id: "collapse",
                type: "button",
                icon: "dxi dxi-menu-left",
            }
        ]
        this.datatoolbarDiscovery.parse(mydata);
    },
    gridArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridArticles,
            columns: [
                {
                    width: 30,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    template: function (text, row, col) {
                        if(row.title){
                            return row.title;
                        }
                        else if(row.name) {
                            return row.name;
                        }
                    },
                },
                {
                    autoWidth: true,
                    id: "type",
                    header: [{ text: "类型", align: "left"}],
                    align: "right",
                    template: function(text, row, col) {
                        if(row.title) {
                            return '<span class="mdi mdi-book"></span>';
                        } else {
                            return '<span class="mdi mdi-book-multiple"></span>';
                        }
                    },
                    tooltipTemplate: function(value, row, col) {
                        if(row.title) {
                            return "文章";
                        } else {
                            return "文集";
                        }
                    },
                    htmlEnable: true,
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
    gridArticles_event() {
        var that = this;
        this.gridArticles.events.on("afterSelect", function (row) {
            if(row.title)
                that.articlePreview(that.gridArticles, row.id)
            else if(row.name)
            {
                that.albumPreview(that.gridArticles, row.id)
            }
        });
    },
    gridArticles_reload(criteria, keywords) {
        var that = this;

        // //flag缺省值为createtime
        // if(typeof(flag) == "undefined")
        //     flag = "createtime";

        // if(typeof(keywords) == "undefined")
        //     keywords = null;

        AjaxDHX.get("/DiscoveryManager/GridArticlesLoad/action",
            {
                criteria: criteria,
                keywords: keywords
            }).then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticles.data.parse(res.data);
                    that.selectDefaultRows_gridArticles();
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
        AjaxDHX.get("/DiscoveryManager/GridAlbum/action",
            {
                criteria: criteria
            }).then(function(res) {
            switch(res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    that.gridArticles.data.add(res.data);
                    that.selectDefaultRows_gridArticles();
                    break;
                case "warning":
                    break;
                case "error":
                    break;
            }
        });
    },
    paginationArticles_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridArticles.data
        });
        mypagination.setPageSize(12)
        return mypagination;
    },
    paginationArticles_event() {

    },
    paginationArticles_reload() {

    },
    // tabbarRanks_create() {
    //     var mytabbar = new TabbarDHX(null, {
    //         mode: "top",
    //         tabAutoWidth: true,
    //         activeTab: "layoutArticlesLatest",
    //         views: [
    //             { id: "layoutArticlesLatest", tab: "最新文章" },
    //             { id: "layoutArticlesRead", tab: "最多阅读" },
    //             { id: "layoutArticlesLiked", tab: "最多点赞" },
    //             { id: "layoutArticlesCited", tab: "最多引用" },
    //             { id: "layoutArticlesSearch", tab: "搜索" },
    //         ]
    //     });
    //     return mytabbar;
    // },
    // tabbarRanks_event() {
    //     // var that = this;
    //     // var myevents = this.tabbarRanks1.events;
    //     // myevents.on("change", function(id, prev){
    //     //     if(id=="layoutArticlesSearch"){
    //     //         that.layoutArticlesSearch_reload()
    //     //     }else{
    //     //         that.layoutArticlesLatest_reload()
    //     //     }
    //     // });
    // },
    // tabbarRanks_reload() {
    //     // 1.1.1 layoutArticlesLatest
    //     this.layoutArticlesLatest = this.layoutArticlesLatest_create()
    //     this.layoutArticlesLatest_event()
    //     this.layoutArticlesLatest_reload()
    //     this.tabbarRanks
    //         .getCell("layoutArticlesLatest")
    //         .attach(this.layoutArticlesLatest)
    //     // 1.1.2 layoutArticlesRead
    //     this.layoutArticlesRead = this.layoutArticlesRead_create()
    //     this.layoutArticlesRead_event()
    //     this.layoutArticlesRead_reload()
    //     this.tabbarRanks
    //         .getCell("layoutArticlesRead")
    //         .attach(this.layoutArticlesRead)
    //     // 1.1.3 layoutArticlesLiked
    //     this.layoutArticlesLiked = this.layoutArticlesLiked_create()
    //     this.layoutArticlesLiked_event()
    //     this.layoutArticlesLiked_reload()
    //     this.tabbarRanks
    //         .getCell("layoutArticlesLiked")
    //         .attach(this.layoutArticlesLiked)
    //     // 1.1.4 layoutArticlesCited
    //     this.layoutArticlesCited = this.layoutArticlesCited_create()
    //     this.layoutArticlesCited_event()
    //     this.layoutArticlesCited_reload()
    //     this.tabbarRanks
    //         .getCell("layoutArticlesCited")
    //         .attach(this.layoutArticlesCited)
    //     // 1.1.5 layoutArticlesSearch
    //     this.layoutArticlesSearch = this.layoutArticlesSearch_create()
    //     this.layoutArticlesSearch_event()
    //     this.layoutArticlesSearch_reload()
    //     this.tabbarRanks
    //         .getCell("layoutArticlesSearch")
    //         .attach(this.layoutArticlesSearch)
    // },
    // // 1.1.1
    // layoutArticlesLatest_create() {
    //     var that = this;
    //     var mylayout = new LayoutDHX(null, {
    //         type: "line",
    //         rows: [
    //             {
    //                 id: "gridArticlesLatest",
    //             }
    //         ]
    //     });
    //     return mylayout;
    // },
    // layoutArticlesLatest_event() {

    // },
    // layoutArticlesLatest_reload() {
    //     // 1.1.1.1 gridArticlesLatest
    //     this.gridArticlesLatest = this.gridArticlesLatest_create()
    //     this.gridArticlesLatest_event()
    //     this.gridArticlesLatest_reload()
    //     this.layoutArticlesLatest
    //         .getCell("gridArticlesLatest")
    //         .attach(this.gridArticlesLatest);
    // },
    // // 1.1.1.1
    // gridArticlesLatest_create() {
    //     var that = this;
    //     var mygrid = new GridDHX(null, {
    //         selection: "row",
    //         keyNavigation: true,
    //         data: this.datagridArticlesLatest,
    //         columns: [
    //             {
    //                 width: 30,
    //                 id: "cntr",
    //                 header: [{ text: "No.", align: "left" }],
    //                 align: "center",
    //                 sortable: false,
    //                 template: function (text, row, col) {
    //                     return that.datagridArticlesLatest.getIndex(row.id) + 1;
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "title",
    //                 header: [{ text: "标题", align: "left" }],
    //                 align: "left",
    //                 template: function (text, row, col) {
    //                     if(row.title){
    //                         return row.title;
    //                     }
    //                     else if(row.name) {
    //                         return row.name;
    //                     }
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "type",
    //                 header: [{ text: "类型", align: "left"}],
    //                 align: "right",
    //                 template: function(text, row, col) {
    //                     if(row.title) {
    //                         return '<span class="mdi mdi-book"></span>';
    //                     }
    //                     else {
    //                         return '<span class="mdi mdi-book-multiple"></span>';
    //                     }
    //                 },
    //                 htmlEnable: true,
    //             },
    //             {
    //                 width: 100,
    //                 id: "createtime",
    //                 header: [{ text: "发布于", align: "center" }],
    //                 align: "center",
    //                 template: function (text, row, col) {
    //                     return dayjs.unix(text).fromNow();
    //                 },
    //             },
    //         ],
    //     });
    //     mygrid.scrollView.config.enable = true;
    //     mygrid.scrollView.config.autoHide = false;
    //     return mygrid;
    // },
    // gridArticlesLatest_event() {
    //     var that = this;
    //     this.gridArticlesLatest.events.on("afterSelect", function (row) {
    //         if(row.title)
    //             that.articlePreview(that.gridArticlesLatest, row.id)
    //         else if(row.name)
    //         {
    //             that.albumPreview(that.gridArticlesLatest, row.id)
    //         }
    //     });
    // },
    // gridArticlesLatest_reload() {
    //     var that = this;
    //     AjaxDHX.get("/DiscoveryManager/GridArticlesLatest/action").then(function (res) {
    //         switch (res.type) {
    //             case "success":
    //                 Helpers.messageX(res.msg);
    //                 that.gridArticlesLatest.data.parse(res.data);
    //                 that.selectDefaultRows_gridArticlesLatest();
    //                 break;
    //             case "warning":
    //                 break;
    //             case "error":
    //                 break;
    //         }
    //     });
    //     AjaxDHX.get("/DiscoveryManager/GridAlbum/action").then(function(res) {
    //         switch(res.type) {
    //             case "success":
    //                 Helpers.messageX(res.msg);
    //                 that.gridArticlesLatest.data.add(res.data);
    //                 that.selectDefaultRows_gridArticlesLatest();
    //                 break;
    //             case "warning":
    //                 break;
    //             case "error":
    //                 break;
    //         }
    //     });
    // },
    // // gridAlbum_reload() {
    // //     var that = this;
    // //     AjaxDHX.get("/Dis")
    // // },
    // getSelectedIds_gridArticlesLatest() {
    //     return Helpers.getSelectedIds_grid(this.gridArticlesLatest);
    // },
    selectDefaultRows_gridArticlesLatest() {
        Helpers.selectDefaultRows_grid(this.gridArticlesLatest, this.datagridArticlesLatest);
    },
    getSelectedIds_gridArticles() {
        return Helpers.getSelectedIds_grid(this.gridArticles);
    },
    selectDefaultRows_gridArticles() {
        Helpers.selectDefaultRows_grid(this.gridArticles, this.datagridArticles);
    },
    // // 1.1.2
    // layoutArticlesRead_create() {
    //     var that = this;
    //     var mylayout = new LayoutDHX(null, {
    //         type: "line",
    //         rows: [
    //             {
    //                 id: "gridArticlesRead",
    //             }
    //         ]
    //     });
    //     return mylayout;
    // },
    // layoutArticlesRead_event() {

    // },
    // layoutArticlesRead_reload() {
    //     // gridArticlesRead
    //     this.gridArticlesRead = this.gridArticlesRead_create()
    //     this.gridArticlesRead_event()
    //     this.gridArticlesRead_reload()
    //     this.layoutArticlesRead.getCell("gridArticlesRead").attach(this.gridArticlesRead);
    // },
    // // 1.1.2.1
    // gridArticlesRead_create() {
    //     var that = this;
    //     var mygrid = new GridDHX(null, {
    //         selection: "row",
    //         keyNavigation: true,
    //         data: this.datagridArticlesRead,
    //         columns: [
    //             {
    //                 width: 30,
    //                 id: "cntr",
    //                 header: [{ text: "No.", align: "left" }],
    //                 align: "center",
    //                 sortable: false,
    //                 template: function (text, row, col) {
    //                     return that.datagridArticlesRead.getIndex(row.id) + 1;
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "title",
    //                 header: [{ text: "标题", align: "left" }],
    //                 align: "left",
    //             },
    //             {
    //                 width: 100,
    //                 id: "createtime",
    //                 header: [{ text: "发布于", align: "center" }],
    //                 align: "center",
    //                 template: function (text, row, col) {
    //                     return dayjs.unix(text).fromNow();
    //                 },
    //             },
    //         ],
    //     });
    //     mygrid.scrollView.config.enable = true;
    //     mygrid.scrollView.config.autoHide = false;
    //     return mygrid;
    // },
    // gridArticlesRead_reload() {
    //     var that = this;
    //     AjaxDHX.get("/DiscoveryManager/GridArticlesRead/action").then(function (res) {
    //         switch (res.type) {
    //             case "success":
    //                 Helpers.messageX(res.msg);
    //                 that.gridArticlesRead.data.parse(res.data)
    //                 break;
    //             case "warning":
    //                 break;
    //             case "error":
    //                 break;
    //         }
    //     });
    // },
    // gridArticlesRead_event() {
    //     var that = this;
    //     this.gridArticlesRead.events.on("afterSelect", function (row) {
    //         that.articlePreview(that.gridArticlesRead, row.id)
    //     });
    // },
    // getSelectedIds_gridArticlesRead() {
    //     return Helpers.getSelectedIds_grid(this.gridArticlesRead);
    // },
    // // 1.1.3
    // layoutArticlesLiked_create() {
    //     var that = this;
    //     var mylayout = new LayoutDHX(null, {
    //         type: "line",
    //         width: "content",
    //         rows: [
    //             {
    //                 id: "gridArticlesLiked",
    //             }
    //         ]
    //     });
    //     return mylayout;
    // },
    // layoutArticlesLiked_event() {

    // },
    // layoutArticlesLiked_reload() {
    //     // gridArticlesLiked
    //     this.gridArticlesLiked = this.gridArticlesLiked_create()
    //     this.gridArticlesLiked_event()
    //     this.gridArticlesLiked_reload()
    //     this.layoutArticlesLiked.getCell("gridArticlesLiked").attach(this.gridArticlesLiked);
    // },
    // // 1.1.3.1
    // gridArticlesLiked_create() {
    //     var that = this;
    //     var mygrid = new GridDHX(null, {
    //         selection: "row",
    //         keyNavigation: true,
    //         data: this.datagridArticlesLiked,
    //         columns: [
    //             {
    //                 width: 30,
    //                 id: "cntr",
    //                 header: [{ text: "No.", align: "left" }],
    //                 align: "center",
    //                 sortable: false,
    //                 template: function (text, row, col) {
    //                     return that.datagridArticlesLiked.getIndex(row.id) + 1;
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "title",
    //                 header: [{ text: "标题", align: "left" }],
    //                 align: "left",
    //             },
    //             {
    //                 width: 100,
    //                 id: "createtime",
    //                 header: [{ text: "发布于", align: "center" }],
    //                 align: "center",
    //                 template: function (text, row, col) {
    //                     return dayjs.unix(text).fromNow();
    //                 },
    //             },
    //         ],
    //     });
    //     mygrid.scrollView.config.enable = true;
    //     mygrid.scrollView.config.autoHide = false;
    //     return mygrid;
    // },
    // gridArticlesLiked_reload() {
    //     var that = this;
    //     AjaxDHX.get("/DiscoveryManager/GridArticlesLiked/action").then(function (res) {
    //         switch (res.type) {
    //             case "success":
    //                 Helpers.messageX(res.msg);
    //                 that.gridArticlesLiked.data.parse(res.data)
    //                 break;
    //             case "warning":
    //                 break;
    //             case "error":
    //                 break;
    //         }
    //     });
    // },
    // gridArticlesLiked_event() {
    //     var that = this;
    //     this.gridArticlesLiked.events.on("afterSelect", function (row) {
    //         that.articlePreview(that.gridArticlesLiked, row.id)
    //     });
    // },
    // getSelectedIds_gridArticlesLiked() {
    //     return Helpers.getSelectedIds_grid(this.gridArticlesLiked);
    // },
    // // 1.1.4
    // layoutArticlesCited_create() {
    //     var that = this;
    //     var mylayout = new LayoutDHX(null, {
    //         type: "line",
    //         rows: [
    //             {
    //                 id: "gridArticlesCited",
    //             }
    //         ]
    //     });
    //     return mylayout;
    // },
    // layoutArticlesCited_event() {

    // },
    // layoutArticlesCited_reload() {
    //     // gridArticlesCited
    //     this.gridArticlesCited = this.gridArticlesCited_create()
    //     this.gridArticlesCited_event()
    //     this.gridArticlesCited_reload()
    //     this.layoutArticlesCited.getCell("gridArticlesCited").attach(this.gridArticlesCited);
    // },
    // // 1.1.4.1
    // gridArticlesCited_create() {
    //     var that = this;
    //     var mygrid = new GridDHX(null, {
    //         selection: "row",
    //         keyNavigation: true,
    //         data: this.datagridArticlesCited,
    //         columns: [
    //             {
    //                 width: 30,
    //                 id: "cntr",
    //                 header: [{ text: "No.", align: "left" }],
    //                 align: "center",
    //                 sortable: false,
    //                 template: function (text, row, col) {
    //                     return that.datagridArticlesCited.getIndex(row.id) + 1;
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "title",
    //                 header: [{ text: "标题", align: "left" }],
    //                 align: "left",
    //             },
    //             {
    //                 width: 100,
    //                 id: "createtime",
    //                 header: [{ text: "发布于", align: "center" }],
    //                 align: "center",
    //                 template: function (text, row, col) {
    //                     return dayjs.unix(text).fromNow();
    //                 },
    //             },
    //         ],
    //     });
    //     mygrid.scrollView.config.enable = true;
    //     mygrid.scrollView.config.autoHide = false;
    //     return mygrid;
    // },
    // gridArticlesCited_reload() {
    //     var that = this;
    //     AjaxDHX.get("/DiscoveryManager/GridArticlesCited/action").then(function (res) {
    //         switch (res.type) {
    //             case "success":
    //                 Helpers.messageX(res.msg);
    //                 that.gridArticlesCited.data.parse(res.data)
    //                 break;
    //             case "warning":
    //                 break;
    //             case "error":
    //                 break;
    //         }
    //     });
    // },
    // gridArticlesCited_event() {
    //     var that = this;
    //     this.gridArticlesCited.events.on("afterSelect", function (row) {
    //         that.articlePreview(that.gridArticlesCited, row.id)
    //     });
    // },
    // getSelectedIds_gridArticlesCited() {
    //     return Helpers.getSelectedIds_grid(this.gridArticlesCited);
    // },
    // // 1.1.5
    // layoutArticlesSearch_create() {
    //     var mylayout = new LayoutDHX(null, {
    //         type: "line",
    //         rows: [
    //             {
    //                 id: "toolbarArticlesSearch",
    //                 height: "content",
    //             },
    //             {
    //                 id: "gridArticlesResult",
    //             }
    //         ]
    //     });
    //     return mylayout;
    // },
    // layoutArticlesSearch_event() {

    // },
    // layoutArticlesSearch_reload() {
    //     // 1.1.5.1 toolbarArticlesSearch
    //     this.toolbarArticlesSearch = this.toolbarArticlesSearch_create();
    //     this.toolbarArticlesSearch_event();
    //     this.toolbarArticlesSearch_reload();
    //     this.layoutArticlesSearch
    //         .getCell("toolbarArticlesSearch")
    //         .attach(this.toolbarArticlesSearch);
    //     // 1.1.5.2 gridArticlesResult
    //     this.gridArticlesResult = this.gridArticlesResult_create();
    //     this.gridArticlesResult_event();
    //     this.gridArticlesResult_reload('latest', '');
    //     this.layoutArticlesSearch
    //         .getCell("gridArticlesResult")
    //         .attach(this.gridArticlesResult);
    // },
    // // 1.1.5.1
    // toolbarArticlesSearch_create() {
    //     var mytoolbar = new ToolbarDHX(null, {
    //         data: this.datatoolbarArticlesSearch,
    //     });
    //     return mytoolbar;
    // },
    // toolbarArticlesSearch_event() {
    //     var that = this;
    //     var myevents = this.toolbarArticlesSearch.events;
    //     myevents.on("inputChange", function (id, newvalue) {
    //         if (id == "search") {
    //             var keywords = document.querySelector("[data-dhx-id=search]").value;
    //             var dict = new Map([["最新", "latest"], ["点赞", "like"],
    //             ["收藏", "cite"], ["阅读", "read"], ["评论", "comment"]])
    //             var criteria = dict.get(that.toolbarArticlesSearch.getState().criteria)
    //             that.gridArticlesResult_reload(criteria, keywords);
    //         }
    //     });
    //     myevents.on("click", function (id) {
    //         if (id == "clear") {
    //             this.setState({ search: "" });
    //             that.gridArticlesResult_reload(criteria, keywords);
    //         }
    //         if (id == "latest" || id == "like" || id == "cite" || id == "read" || id == "comment") {
    //             var criteria = id;
    //             var keywords = document.querySelector("[data-dhx-id=search]").value;
    //             that.gridArticlesResult_reload(criteria, keywords);
    //         }
    //     });
    // },
    // toolbarArticlesSearch_reload() {
    //     var mydata = [
    //         {
    //             id: "search",
    //             type: "input",
    //             icon: "dxi dxi-magnify",
    //             placeholder: "请输入关键字",
    //             tooltip: "通过关键字筛选"
    //         },
    //         {
    //             id: "clear",
    //             icon: "iconfont icon-qingchu",
    //             value: "清除"
    //         },
    //         {
    //             type: "spacer",
    //         },
    //         {
    //             type: "title",
    //             icon: "<i id='myalbum_detail', class='dxi dxi-view-sequential'></i>",
    //             value: ""
    //         },
    //         {
    //             id: "criteria",
    //             type: "selectButton",
    //             value: "最新",
    //             items: [
    //                 { value: "最新", id: "latest" },
    //                 { value: "点赞", id: "like" },
    //                 { value: "收藏", id: "cite" },
    //                 { value: "阅读", id: "read" },
    //                 { value: "评论", id: "comment" },
    //             ]
    //         },
    //     ];
    //     this.datatoolbarArticlesSearch.parse(mydata);
    // },
    // // 1.1.5.2
    // gridArticlesResult_create() {
    //     var that = this;
    //     var mygrid = new GridDHX(null, {
    //         selection: "row",
    //         keyNavigation: true,
    //         data: this.datagridArticlesResult,
    //         height: 40,
    //         headerRowHeight: 40,
    //         columns: [
    //             {
    //                 width: 30,
    //                 id: "cntr",
    //                 noHeader: true,
    //                 header: [{ text: "No.", align: "left" }],
    //                 align: "center",
    //                 sortable: false,
    //                 template: function (text, row, col) {
    //                     return that.datagridArticlesResult.getIndex(row.id) + 1;
    //                 },
    //             },
    //             {
    //                 autoWidth: true,
    //                 id: "title",
    //                 header: [{ text: "标题", align: "left" }],
    //                 align: "left",
    //             },
    //             {
    //                 width: 100,
    //                 id: "createtime",
    //                 header: [{ text: "发布于", align: "center" }],
    //                 align: "center",
    //                 template: function (text, row, col) {
    //                     return dayjs.unix(text).fromNow();
    //                 },
    //             },
    //         ],
    //     });
    //     mygrid.scrollView.config.enable = true;
    //     mygrid.scrollView.config.autoHide = false;
    //     return mygrid;
    // },
    // gridArticlesResult_event() {
    //     var that = this;
    //     this.gridArticlesResult.events.on("afterSelect", function (row) {
    //         that.articlePreview(that.gridArticlesResult, row.id)
    //     });
    // },
    // gridArticlesResult_reload(criteria, keywords) {
    //     // 默认为加载最新的，无关键字
    //     var that = this;
    //     AjaxDHX.get("/DiscoveryManager/GridArticlesResult/action", { criteria: criteria, keywords: keywords })
    //         .then(function (res) {
    //             that.gridArticlesResult.data.parse(res.data)
    //         })
    //     // var lazyDataProxy = new LazyDataProxy("/articles", {
    //     //     from: 0,
    //     //     limit: 30,
    //     //     prepare: 5,
    //     //     delay: 150,
    //     // });
    //     // that.gridArticlesResult.data.load(lazyDataProxy);
    // },
    // getSelectedIds_gridArticlesResult() {
    //     return Helpers.getSelectedIds_grid(this.gridArticlesResult);
    // },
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
                    var barinfo = "<div style='padding: 0; overflow:scroll'><table style='text-align: center;'width=80%>" +
                        "<tr>" +
                        "<td><i class='iconfont icon-zuozhe'></i> " + res.data.creatorrealname + "</td>" +
                        "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                        "<td><i class='iconfont icon-dianzan'></i> " + res.data.likes + "</td>" +
                        "<td><i class='iconfont icon-yinyong1'></i> " + res.data.cites + "</td>" +
                        "<td><i class='iconfont icon-pinglun'></i> " + res.data.comments + "</td>" +
                        "</tr></table></div>";
                    var html = "<div class='discovery'><div class='title'>" + marked.parse(res.data.title) + "</div>" +
                        "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                        "<div class='lookup'>" + marked.parse(res.data.content) + "</div></div>";
                    // 添加行号（在attachHTML前）
                    var module = document.createElement("div");
                    module.innerHTML = html;
                    var blocks = module.querySelectorAll('pre code');
                    blocks.forEach((block) => {
                        hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
                        block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                        block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
                    });
                    that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML(module.innerHTML);
                    // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
                    AwaitRedrawDHX().then(function () {
                        var module = document.getElementsByClassName("discovery")[0];
                        var blocks = module.querySelectorAll('pre code');
                        blocks.forEach((block) => {
                            let copy = document.createElement('div')
                            copy.classList.add('hljs-copy')
                            copy.innerText = '复制'
                            block.style.position = "relative";
                            block.appendChild(copy)
                            //添加点击事件
                            copy.addEventListener('click', () => {
                                let textarea = document.createElement('textarea')
                                document.body.appendChild(textarea);
                                textarea.setAttribute('readonly', 'readonly')
                                textarea.value = block.innerText.substr(0, block.innerText.length - 2);
                                textarea.select();
                                navigator.clipboard.writeText(textarea.value)
                                copy.innerText = '复制成功'
                                document.body.removeChild(textarea);
                            })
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
    htmlTheAlbum_create() {
        
    },
    htmlTheAlbum_event() {
    },
    htmlTheAlbum_reload(albumid) {
        var that = this;
        that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML("")
        this.sidebarTheArticle.data.getItem('articleid').value = albumid;
        AjaxDHX.get("/DiscoveryManager/HtmlTheAlbum/action", {
            albumid: albumid
        })
        .then(function(res) {
            switch(res.type) {
                case 'success':
                    var barinfo = "<div style='padding: 0; overflow:scroll'><table style='text-align: center;'width=80%>" +
                        "<tr>" +
                        "<td><i class='iconfont icon-zuozhe'></i> " + res.data.albumcreatorrealname + "</td>" +
                        "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                        "<td><i class='iconfont icon-dianzan'></i> " + res.data.likes + "</td>" +
                        "<td><i class='iconfont icon-yinyong1'></i> " + res.data.cites + "</td>" +
                        "<td><i class='iconfont icon-pinglun'></i> " + res.data.comments + "</td>" +
                        "</tr></table></div>";

                    var catalog = "<h1>目录:</h1><div>";
                    var article_content = "";
                    var album_content = "<h1>内容：</h1>";
                    var i = 0;
                    for(var i = 0;i < res.data.articles.length;i++){
                        catalog += '<a href="' + '#id-' + i + '">' + (i + 1) + '、' + res.data.articles[i].title + ' by ' + res.data.articlecreatorrealname[i] + '</a><br>';
                        var article_content1 =  
                            "<div style='padding: 0; overflow:scroll'><table style='text-align: center;'width=80%>" +
                            "<tr>" +
                            "<td><i class='iconfont icon-zuozhe'></i> " + res.data.articlecreatorrealname[i] + "</td>" +
                            "</tr></table></div>";
                        article_content = '<div id="' + 'id-' + i + '">' +  
                        "<div class='discovery'><div class='title'>" + marked.parse(res.data.articles[i].title) + "</div>" +
                        "<div class='description'>" + marked.parse(article_content1) + "</div>" +
                        "<div class='lookup'>" + marked.parse(res.data.articles[i].content) + "</div></div>" +
                        '</div>'+"<div id='logo"+""+i+""+"'>返回顶部</div><style>#logo"+""+i+""+"{\
                            background-color: rgb(129, 192, 242);position:relative;left: 700px;bottom: 20px;\
                            text-align: center;width: 60px;height: 60px;line-height: 60px;color: #fff;\
                            border-radius: 50%;cursor: pointer;}</style>";
                        album_content += article_content;
                    }
                    // res.data.articles.forEach((value)=>{
                        
                    //     i++;                      
                    // })  
                    catalog += "</div>";
                    
                    // var toTop="<div style='background-color: rgb(129, 192, 242);position: fixed;right: 45px;\
                    //             bottom: 10px;text-align: center;width: 60px;height: 60px;line-height: 60px;\
                    //             color: #fff;border-radius: 50%;display:none;cursor: pointer'>返回顶部</div>";
                    
                    var html = "<div id='Top' class='discovery' style='overflow:scroll'><div class='title'>" + marked.parse(res.data.name) + "</div>" +
                        "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                        "<div class='catalog'>" + marked.parse(catalog) +"</div></div>";
                    html = html+album_content;
                    var module = document.createElement("div");
                    module.innerHTML = html;
                    var blocks = module.querySelectorAll('pre code');
                    blocks.forEach((block) => {
                        hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
                        block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                        block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
                    });
                    that.layoutDiscoveryManager.getCell("htmlTheArticle").attachHTML(module.innerHTML);
                    // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
                    AwaitRedrawDHX().then(function () {
                        for(var i = 0;i < res.data.articles.length;i++){
                            (function(num){
                                var t="logo"+""+i;
                                var toTop=document.getElementById(t);
                                toTop.addEventListener('click',()=>{
                                    var height=toTop.getBoundingClientRect().top;
                                    // var height=toTop.scrollTop;
                                    console.log("滚动");
                                    console.log(height);
                                    console.log(toTop.id);
                                    // window.location.hash="#Top";
                                    // scrollTo(1300,500);
                                    document.getElementById('Top').scrollIntoView(false);
                                    t=setInterval(() => {
                                        height-=50;
                                        if(height>0){
                                            window.scrollTo(0,height);
                                        }else{
                                            window.scrollTo(0,0);
                                            clearInterval(t);
                                        }
                                    }, 10);
                                },true)
                            })(i);
                            // var t="logo"+""+i;
                            // var toTop=document.getElementById(t);
                            // t="#"+"logo"+""+i;
                            // toTop.addEventListener('click',()=>{
                            //     var height=toTop.getBoundingClientRect().top;
                            //     // var height=toTop.scrollTop;
                            //     console.log("滚动");
                            //     console.log(height);
                            //     console.log(toTop.id);
                            //     // window.location.hash="#Top";
                            //     // scrollTo(1300,500);
                            //     document.getElementById('Top').scrollIntoView(false);
                            //     t=setInterval(() => {
                            //         height-=50;
                            //         if(height>0){
                            //             window.scrollTo(0,height);
                            //         }else{
                            //             window.scrollTo(0,0);
                            //             clearInterval(t);
                            //         }
                            //     }, 10);
                            // },true)
                        }
                        
                        var module = document.getElementsByClassName("discovery")[0];
                        var blocks = module.querySelectorAll('pre code');
                        blocks.forEach((block) => {
                            let copy = document.createElement('div')
                            copy.classList.add('hljs-copy')
                            copy.innerText = '复制'
                            block.style.position = "relative";
                            block.appendChild(copy)
                            //添加点击事件
                            copy.addEventListener('click', () => {
                                let textarea = document.createElement('textarea')
                                document.body.appendChild(textarea);
                                textarea.setAttribute('readonly', 'readonly')
                                textarea.value = block.innerText.substr(0, block.innerText.length - 2);
                                textarea.select();
                                navigator.clipboard.writeText(textarea.value)
                                copy.innerText = '复制成功'
                                document.body.removeChild(textarea);
                            })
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
                case 'warning':
                    break;
                case 'error':
                    break;
            }
        })
    },
    // 2.2
    sidebarTheArticle_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
            collapsed: true,
            data: [
                {
                    // 存放此时打开的文章
                    id: "articleid",
                    value: ""
                },
                {
                    // 存放文章作者姓名
                    id: "author",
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
                    icon: "iconfont icon-pinglun",
                    css: "sidebar_count"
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
        mysidebar.hide("author")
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
                    if (navigator.clipboard) {
                        navigator.clipboard.writeText(articleURL)
                            .then(function () {
                                MessageDHX({
                                    text: "分享链接已复制",
                                    expire: 2000,
                                });
                            });
                    } else {
                        window.open(articleURL, '_blank');
                    }
                    break;
                case "articleComment":
                    var articleid = that.sidebarTheArticle.data.getItem("articleid").value;
                    that.dataviewArticleComment_reload(articleid)
                    that.formArticleComment.getItem('articleid').setValue(that.sidebarTheArticle.data.getItem('articleid').value)
                    that.formArticleComment.getItem('commentid').setValue("")
                    that.layoutArticleComment_reload()
                    that.popupArticleComment.show(document.querySelector("[data-dhx-id=articleComment]"), {
                        centering: true,
                        auto: true,
                        mode: "left",
                        indent: 0
                    });
                    that.popupArticleComment.hide()
                    break;
                case "articleModify":
                    var articleid = that.sidebarTheArticle.data.getItem("articleid").value
                    LayoutMineModify.windowArticleModify_reload(articleid)
                    windowArticleModify.show()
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
                that.sidebarTheArticle.data.getItem('articleComment').count = res.data['commentCount']
                that.sidebarTheArticle.data.getItem('author').value = res.data['author']
                that.sidebarTheArticle.paint();
            })
    },
    popupArticleComment_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleComment_event() {

    },
    popupArticleComment_reload() {

    },
    layoutArticleComment_create() {
        var mylayout = new LayoutDHX(null, {
            width: 400,
            height: 600,
            // height: 967,
            type: "line",
            rows: [
                {
                    id: "toolbarArticleComment",
                    height: 54,
                },
                {
                    id: "dataviewArticleComment"
                },
                {
                    id: "formArticleComment",
                    height: 120,
                }
            ]
        })
        return mylayout;
    },
    layoutArticleComment_event() {

    },
    layoutArticleComment_reload() {
        // TODO：自适应大小
        this.popupArticleComment.height = window.innerHeight
        this.layoutArticleComment.height = window.innerHeight
    },
    toolbarArticleComment_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                {
                    id: "reply-article",
                    type: "button",
                    value: "回复此文章",
                },
                {
                    type: "spacer"
                },
                {
                    id: "order",
                    type: "button",
                    value: "最新",
                    multiClick: true,
                    view: 'link',
                },
                // {
                //     id: "criteria",
                //     type: "selectButton",
                //     value: "最新",
                //     css: "selectButton",
                //     items: [
                //         { value: "the loooooooong button", id: "latest" },
                //         { value: "the loooooooonger button", id: "earliest" },
                //         // { value: "the loooooooongest button", id: "justauthor" },
                //     ]
                // },
            ]
        });
        return mytoolbar;
    },
    toolbarArticleComment_event() {
        var that = this;
        var myevents = this.toolbarArticleComment.events;
        myevents.on("click", function (id, e) {
            switch (id) {
                case "reply-article":
                    that.formArticleComment.getItem("commentid").setValue(null)
                    that.formArticleComment.getItem('content').setProperties({
                        placeholder: '回复此文章（作者@' + that.sidebarTheArticle.data.getItem('author').value + "） : "
                    });
                    break;
                case "order":
                    if (that.toolbarArticleComment.data._order[2]['value'] == "最新") {
                        that.toolbarArticleComment.data._order[2]['value'] = "最早"
                        that.toolbarArticleComment.paint()
                        that.dataDataviewArticleComment.sort({
                            rule: (a, b) => a.createtime > b.createtime ? 1 : (a.createtime < b.createtime ? -1 : 0)
                        }, { smartSorting: true });
                    } else {
                        that.toolbarArticleComment.data._order[2]['value'] = "最新"
                        that.toolbarArticleComment.paint()
                        that.dataDataviewArticleComment.sort({
                            rule: (a, b) => a.createtime > b.createtime ? -1 : (a.createtime < b.createtime ? 1 : 0)
                        }, { smartSorting: true });
                    }
                // case "criteria":
                //     if (id == "latest" || id == "earliest" || id == "justauthor") {
                //         var criteria = id;
                //         console.log(id)
                //         // that.dataviewArticleComment_reload(criteria);
                //     }
                //     break;
            }
        });
    },
    toolbarArticleComment_reload() {

    },
    dataviewArticleComment_create() {
        var mydataview = new DataViewDHX(null, {
            gap: 5,
            data: this.dataDataviewArticleComment,
            template: templateComments
        })
        return mydataview;
    },
    dataviewArticleComment_event() {
        var that = this;
        var myevents = this.dataviewArticleComment.events;
        myevents.on("click", function (id, e) {
        });
        myevents.on("doubleClick", function (id, e) {
        })
    },
    dataviewArticleComment_reload(articleid) {
        var that = this;
        AjaxDHX.get("/DataviewArticleComment/action", { articleid: articleid })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        that.dataDataviewArticleComment.parse(res.data)
                        AwaitRedrawDHX().then(function () {
                            document.querySelectorAll('.comment-nreplies').forEach(element => {
                                element.addEventListener('click', function () {
                                    console.log(element.getAttribute('commentid'))
                                });
                            })
                            document.querySelectorAll('.comment-delete').forEach(element => {
                                element.addEventListener('click', function () {
                                    that.commentDelete(element.getAttribute('commentid'));
                                });
                            })
                            document.querySelectorAll('.comment-reply').forEach(element => {
                                element.addEventListener('click', function () {
                                    that.formArticleComment.getItem("commentid").setValue(element.getAttribute('commentid'))
                                    var item = that.dataviewArticleComment.getFocusItem()
                                    that.formArticleComment.getItem('content').setProperties({
                                        placeholder: '回复 @' + element.getAttribute('creator') + " : "
                                    });
                                });
                            })
                        })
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
    formArticleComment_create() {
        var myform = new FormDHX(null, {
            height: 120,
            cols: [{
                id: "articleid",
                type: "input",
                width: "50",
                value: ""
            },
            {
                id: "commentid",
                type: "input",
                width: "50",
                value: ""
            },
            {
                id: "content",
                type: "textarea",
                width: "316",
                height: "100",
                require: true,
                placeholder: "发一条友善的评论",
            },
            {
                type: "spacer",
            },
            {
                id: "commentsubmit",
                type: "button",
                value: "发布",
                css: "commentsubmit_button",
                height: "100%",
            }]
        })
        myform.getItem("articleid").hide();
        myform.getItem("commentid").hide();
        return myform;
    },
    formArticleComment_event() {
        var that = this;
        this.formArticleComment.getItem("commentsubmit").events.on("click", function () {
            var articleid = that.formArticleComment.getItem('articleid').getValue()
            var commentid = that.formArticleComment.getItem('commentid').getValue()
            var content = that.formArticleComment.getItem('content').getValue()
            AjaxDHX.post("/DataviewArticleComment/create", {
                articleid: articleid,
                commentid: commentid,
                content: content,
                _token: that.getCSRF()
            })
                .then(function (res) {
                    var articleid = that.sidebarTheArticle.data.getItem("articleid").value;
                    that.dataviewArticleComment_reload(articleid)
                    that.sidebarTheArticle_reload(articleid)
                })
        })
    },
    formArticleComment_reload() {

    },
    popupAlbumArticle_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupAlbumArticle_event() {

    },
    popupAlbumArticle_reload() {

    },
    layoutAlbumArticle_create() {
        var mylayout = new Layout(null, {
            width: 400,
            height: 600,
            type: "line",
            rows:[
                {
                    id: "gridAlbumArticle"
                },
                {
                    id: "toolbarArticleSubmit"
                }
            ]
        });
        return mylayout;
    },
    layoutAlbumArticle_event() {

    },
    layoutAlbumArticle_reload(albumid) {
        this.gridAlbumArticle = this.gridAlbumArticle_create();
        this.gridAlbumArticle_event();
        this.gridAlbumArticle_reload(albumid);
        this.layoutAlbumArticle.getCell('gridAlbumArticle').attach(this.gridAlbumArticle);
    },
    gridAlbumArticle_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridAlbumArticle,
            columns: [
                {
                    id: "name",
                    header: [{ text: "类别", align: "center" }],
                    align: "left",
                    sortable: false,
                    autoWidth: true,
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridAlbumArticle_event() {
        var that = this;
        this.gridArticlesLatest.events.on("afterSelect", function (row) {
            that.articlePreview(that.gridAlbumArticle, row.id);
        });
    },
    gridAlbumArticle_reload(albumid) {
        var that = this;
        AjaxDHX.get("/DiscoveryManager/GridAlbumArticle/action", {
            albumid: albumid
        })
        .then(function (res) {
            switch(res.type) {
                case 'success':
                    that.gridAlbumArticle.data.parse(res.data);
                    break;
                case 'warning':
                    break;
                case 'error':
                    break;
            }
        })
    },
    commentDelete(commentid) {
        var that = this;
        AjaxDHX.delete("/DataviewArticleComment/delete", {
            commentid: commentid,
            _token: that.getCSRF()
        })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        var articleid = that.sidebarTheArticle.data.getItem("articleid").value;
                        that.dataviewArticleComment_reload(articleid)
                        that.sidebarTheArticle_reload(articleid)
                        break;
                    case "warning":
                    case "error":
                        Helpers.messageX(res.msg);
                        break;
                }
            })
    },
    articlePreview(grid, id) {
        this.htmlTheArticle_reload(id);
        this.sidebarTheArticle_reload(id)
        this.cancelOtherSelect(grid)
    },
    albumPreview(grid, id) {
        // var that = this;
        // that.layoutAlbumArticle = that.layoutAlbumArticle_create();
        // that.layoutAlbumArticle_event();
        // that.layoutAlbumArticle_reload(id)
        // that.popupAlbumArticle.show(document.querySelector("[data-dhx-id=layoutArticlesLatest]"), {
        //     centering: true,
        //     auto: true,
        //     mode: "left",
        //     indent: 0
        // });
        // that.popupAlbumArticle.hide()
        // that.cancelOtherSelect(grid);
        this.htmlTheAlbum_reload(id)
        this.sidebarTheArticle_reload(id)
        this.cancelOtherSelect(grid)
    },
    cancelOtherSelect(object) {
        var objectList = [this.gridArticles];
        //var objectList = [this.gridArticlesLatest, this.gridArticlesResult, this.gridArticlesRead, this.gridArticlesLiked, this.gridArticlesCited];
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
