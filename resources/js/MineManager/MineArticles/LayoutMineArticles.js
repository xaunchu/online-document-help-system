import {
    DataCollection,
    Layout as LayoutDHX,
    TreeCollection,
    Toolbar as ToolbarDHX,
    Grid as GridDHX,
    Popup as PopupDHX,
    Sidebar as SidebarDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
    Tree as TreeDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
import { Helpers } from "../../kinghelpers";
import { WindowUpsertArticle } from "./UpsertArticle/WindowUpsertArticle";
import dayjs from "dayjs";
import katex from 'katex';
import hljs from "highlight.js";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import "../katex.min.css";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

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
let LayoutMineArticles = ({
    orgid: null,
    // 0
    layoutMineArticles: null,
    // 1.col1.row1
    toolbarArticles: null,
    datatoolbarArticles: new TreeCollection(),
    // 2.col1.row2
    gridArticles: null,
    datagridArticles: new DataCollection(),
    // 2.1 UpsertArticle
    // 3.col2.col1
    htmlTheArticle: null,
    // 4.col2.col2
    sidebarTheArticle: null,
    //
    popupArticleKeywords: null,
    layoutArticleKeywords: null,

    popupArticleSubmit: null,
    layoutArticleSubmit: null,
    toolbarArticleSubmit: null,

    gridArticleCategories: null,
    datagridArticleCategories: null,
    toolbarArticleKeywords: null,
    gridArticleKeywords: null,
    datagridArticleKeywords: new DataCollection(),
    datagridArticleCategories: new DataCollection(),

    treeMyCategories: null,
    datatreeMyCategories: new TreeCollection(),
    treePublicCategories: null,
    datatreePublicCategories: new TreeCollection(),

    init(orgid) {
        this.orgid = orgid;
        this.layoutMineArticles && this.layoutMineArticles.destructor();
        this.layoutMineArticles = this.layoutMineArticles_create()
        this.layoutMineArticles_event()
        this.layoutMineArticles_reload()
        return this.layoutMineArticles;
    },
    // 0
    layoutMineArticles_create() {
        var mylayout = new LayoutDHX(null, {
            type: "none",
            css: "cellheight",
            cols: [
                {
                    header: "文章列表",
                    resizable: true,
                    collapsable: true,
                    width: 512,
                    full: false,
                    type: "none",
                    id: "colArticles",
                    rows: [
                        {
                            id: "toolbarArticles",
                            height: "content",
                        },
                        {
                            id: "gridArticles"
                        },
                    ]
                },
                {
                    resizable: true,
                    cols: [
                        {
                            id: "htmlTheArticle",
                            padding: 10,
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
    layoutMineArticles_event() {
        let that = this;
        this.layoutMineArticles.events.on("afterExpand", function (id) {
            if (id == "colArticles") {
                that.layoutMineArticles.getCell(id).config.full = false;
            }
        });
        this.layoutMineArticles.events.on("afterCollapse", function (id) {
            if (id == "colArticles") {
                that.layoutMineArticles.getCell(id).config.full = true;
            }
        });
    },
    layoutMineArticles_reload() {
        // 1.toolbarArticles
        this.toolbarArticles && this.toolbarArticles.destructor();
        this.toolbarArticles = this.toolbarArticles_create();
        this.toolbarArticles_event();
        this.toolbarArticles_reload();
        this.layoutMineArticles
            .getCell("toolbarArticles")
            .attach(this.toolbarArticles);
        // 2.gridArticles
        this.gridArticles && this.gridArticles.destructor();
        this.gridArticles = this.gridArticles_create();
        this.gridArticles_event();
        this.gridArticles_reload(true);
        this.layoutMineArticles
            .getCell("gridArticles")
            .attach(this.gridArticles);
        // 3.htmlTheArticle
        // 4.sidebarTheArticle
        this.sidebarTheArticle && this.sidebarTheArticle.destructor();
        this.sidebarTheArticle = this.sidebarTheArticle_create();
        this.sidebarTheArticle_event();
        // this.sidebarTheArticle_reload(articleid)
        this.layoutMineArticles
            .getCell("sidebarTheArticle")
            .attach(this.sidebarTheArticle);
        //
        this.popupArticleSubmit = this.popupArticleSubmit_create();
        this.popupArticleSubmit_event();
        this.popupArticleSubmit_reload();
        this.layoutArticleSubmit = this.layoutArticleSubmit_create();
        this.layoutArticleSubmit_event();
        this.layoutArticleSubmit_reload();
        this.popupArticleSubmit.attach(this.layoutArticleSubmit);
        this.popupArticleKeywords = this.popupArticleKeywords_create();
        this.popupArticleKeywords_event();
        this.popupArticleKeywords_reload();
        this.layoutArticleKeywords = this.layoutArticleKeywords_create();
        this.layoutArticleKeywords_event();
        this.layoutArticleKeywords_reload();
        this.popupArticleKeywords.attach(this.layoutArticleKeywords);
    },
    // 1
    toolbarArticles_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: this.datatoolbarArticles,
        });
        return mytoolbar;
    },
    toolbarArticles_event() {
        var that = this;
        this.toolbarArticles.events.on("click", function (id, e) {
            switch (id) {
                case "insert":
                    that.tryInsertArticle();
                    break;
                case "modify":
                    that.tryModifyArticle();
                    break;
                case "delete":
                    if (articleids.length != 0) {
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除或取消收藏这些文章吗？",
                            buttons: ["取消", "确认"],
                        }).then(function (id) {
                            if (id) {
                                that.articlesDelete(articleids);
                                console.log("已确认删除id为" + articleids + "的文章")
                            }
                        })
                    }
                    break;
                case "publish":
                    that.tryPublishArticles();
                    break;
                case "unpublish":
                    that.tryUnpublishArticles();
                    break;
                case "refresh":
                    that.toolbarArticles.setState({ keywords: "" });
                    that.gridArticles_reload(true);
                    break;
                case "collapse":
                    that.layoutMineArticles.getCell("colArticles").toggle();
                    break;
            }
        });
        this.toolbarArticles.events.on("input", function (id, keywords) {
            switch (id) {
                case "keywords":
                    that.gridArticles_reload();
                    break;
            }
        });
    },
    toolbarArticles_reload() {
        var mydata = [
            {
                id: "insert",
                icon: "mdi mdi-plus",
                tooltip: "添加",
            },
            {
                id: "modify",
                tooltip: "修改",
                icon: "mdi mdi-pencil",
            },
            {
                id: "delete",
                icon: "mdi mdi-delete red",
                tooltip: "删除",
            },
            {
                id: "publish",
                tooltip: "提交审核并发布",
                icon: "mdi mdi-publish blue"
            },
            {
                id: "unpublish",
                tooltip: "撤销",
                icon: "mdi mdi-publish-off red"
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入关键字",
                width: 120,
                tooltip:
                    "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "mdi mdi-magnify",
            },
            {
                id: "refresh",
                tooltip: "刷新",
                icon: "mdi mdi-rotate-right"
            },
            {
                id: "collapse",
                type: "navItem",
                icon: "mdi mdi-chevron-left",
            }
        ];
        this.datatoolbarArticles.parse(mydata);
    },
    getKeywords_toolbarArticles() {
        return Helpers.getInputValue_toolbar(this.toolbarArticles, "keywords");
    },
    // 2
    gridArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridArticles,
            autoHeight: true,
            height: "auto",
            headerTooltip: true,
            columns: [
                {
                    id: "cntr",
                    width: 40,
                    header: [{ text: "#", align: "center" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    id: "title",
                    autoWidth: true,
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    htmlEnable: true,
                    template: (title, row) => {
                        return (
                            row.isMine
                                ? `<span class="mdi mdi-account blue" title="我的"></span>`
                                : `<span class="mdi mdi-account gray"></span>`
                        ) + (
                                row.isAlbum
                                    ? `<span class="mdi mdi-book-multiple blue" title="我的"></span>`
                                    : `<span class="mdi mdi-book gray"></span>`)
                            + title
                    },
                },
                {
                    id: "status",
                    width: 40,
                    header: [{
                        text: "<span class='mdi mdi-list-status'></span>",
                        tooltip: true,
                        tooltipTemplate: () => {
                            return "状态";
                        },
                        align: "center"
                    }],
                    align: "left",
                    htmlEnable: true,
                    template: function (text, row, col) {
                        switch (row.status) {
                            case 'confirmed':
                                return '<span class="mdi mdi-check"></span>';
                            case 'applied':
                                return '<span class="mdi mdi-shield-search"></span>';
                            case 'rejected':
                                return '<span class="mdi mdi-close"></span>';
                            case 'reedited':
                                return '<span class="mdi mdi-eye-refresh"></span>';
                        }
                    },
                    tooltipTemplate: function (value, row, col) {
                        switch (row.status) {
                            case "confirmed":
                                return "通过";
                            case "applied":
                                return "正在审核";
                            case "rejected":
                                return "不通过";
                            case "reedited":
                                return "再编辑";
                        }
                    }
                },
                {
                    width: 80,
                    id: "modifytime",
                    sortable: false,
                    htmlEnable: true,
                    header: [{
                        text: `<span class="mdi mdi-calendar-clock"></span>`,
                        align: "center",
                        tooltip: true,
                        tooltipTemplate: () => {
                            return "最后修改时间";
                        },
                    }],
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
        this.gridArticles.events.on("AfterSelect", (row, col, e) => {
            that.htmlTheArticle_reload(row.id);
            that.sidebarTheArticle_reload(row.id);
        });
        // this.gridArticles.events.on("beforeSelect", function (row, column, e) {
        //     AwaitRedrawDHX().then(function () {
        //         var cells = that.gridArticles.selection.getCells()
        //         if (cells.length == 1) {
        //             if (cells[0].row.isMine == true) {
        //                 that.toolbarArticles.enable("modify")
        //             } else {
        //                 that.toolbarArticles.disable("modify")
        //             }
        //         } else {
        //             that.toolbarArticles.disable("modify")
        //         }
        //         that.htmlTheArticle_reload(row.id);
        //         that.sidebarTheArticle_reload(row.id);
        //     })
        // });
    },
    gridArticles_reload(sel = false) {
        var that = this;
        let title = "获取我的文章列表";
        AjaxDHX.get("/MineManager/MineArticles/GridArticles/action", {
            keywords: this.getKeywords_toolbarArticles(),
        }).then(function (res) {
            that.datagridArticles.removeAll();
            switch (res.type) {
                case "success":
                    that.datagridArticles.parse(res.data.articles);
                    if (sel) that.selectDefaultRows_gridArticles();
                    Helpers.messageX(res.msg, title);
                    break;
                case "warning":
                    Helpers.messageX(res.msg, title);
                    break;
                case "error":
                    Helpers.alertX(res.msg, title);
                    break;
            }
        }).catch(e => {
            Helpers.alertX("发生意外错误！", title);
        });
    },
    getSelectedIds_gridArticles() {
        return Helpers.getSelectedIds_grid(this.gridArticles);
    },
    selectDefaultRows_gridArticles() {
        Helpers.selectDefaultRows_grid(this.gridArticles, this.datagridArticles);
    },
    selectRows_gridArticles(articleids) {
        Helpers.selectRows_grid(this.gridArticles, articleids);
    },
    // 2.1 UpsertArticle
    tryInsertArticle() {
        let that = this;
        let title = "检测是否有权添加新文章";
        AjaxDHX.get("/MineManager/MineArticles/InsertArticle/can", {
            orgid: this.orgid,
        }).then(function (res) {
            switch (res.type) {
                case "error":
                    Helpers.alertX(res.msg, title);
                    break;
                case "warning":
                    Helpers.messageX(res.msg, title);
                    break;
                case "success":
                    WindowUpsertArticle.init(that.orgid, 0, "", that).show();
                    Helpers.messageX(res.msg, title);
                    break;
            }
        }).catch(e => {
            Helpers.alertX("发生意外错误！", title);
        });
    },
    tryModifyArticle() {
        let that = this;
        var articleids = that.getSelectedIds_gridArticles();
        if (articleids.length != 1) {
            Helpers.alertX("请选中1篇文章！");
            return;
        }
        let title = "检测是否有权修改文章";
        AjaxDHX.get(
            "/MineManager/MineArticles/ModifyArticle/can",
            {
                orgid: this.orgid,
                articleid: articleids[0],
            }
        ).then(function (res) {
            switch (res.type) {
                case "error":
                    Helpers.alertX(res.msg, title);
                    break;
                case "warning":
                    Helpers.messageX(res.msg, title);
                    break;
                case "success":
                    Helpers.messageX(res.msg, title);

                    WindowUpsertArticle.init(that.orgid, articleids[0], res.data.mediaurl, that).show();
                    break;
            }
        }).catch(function (err) {
            Helpers.alertX("发生意外错误！", title);
        });
    },
    // 2.x PublishArticles
    tryPublishArticles() {
        let that = this;
        let title = "尝试提交文章";
        let articleids = this.getSelectedIds_gridArticles();
        if (articleids.length == 0) {
            Helpers.alertX("请选中要提交的文章！", title);
            return;
        }
        this.PublishArticles(articleids);
    },
    PublishArticles(articleids) {
        let that = this;
        let title = "提交发表文章";
        AjaxDHX.put("/MineManager/MineArticles/PublishArticles/action", {
            articleids: articleids,
            _token: Helpers.getCSRF(),
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    articleids.forEach(articleid => {
                        that.datagridArticles.update(articleid, {
                            status: "applied",
                        });
                    });
                    Helpers.messageX(res.msg, title);
                    break;
                case "warning":
                    Helpers.messageX(res.msg, title);
                    break;
                case "error":
                    Helpers.alertX(res.msg, title);
                    break;
            }
        }).catch(e => {
            Helpers.alertX("发生意外错误！", title);
        });
    },
    // 2.x Unpublish
    tryUnpublishArticles() {
        let that = this;
        let title = "尝试撤销文章";
        let articleids = this.getSelectedIds_gridArticles();
        if (articleids.length == 0) {
            Helpers.alertX("请选中要撤销的文章！", title);
            return;
        }
        this.UnpublishArticles(articleids);
    },
    UnpublishArticles(articleids) {
        let that = this;
        let title = "撤销发表文章";
        AjaxDHX.put("/MineManager/MineArticles/UnpublishArticles/action", {
            articleids: articleids,
            _token: Helpers.getCSRF(),
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    articleids.forEach(articleid => {
                        that.datagridArticles.update(articleid, {
                            status: "reediting",
                        });
                    });
                    Helpers.messageX(res.msg, title);
                    break;
                case "warning":
                    Helpers.messageX(res.msg, title);
                    break;
                case "error":
                    Helpers.alertX(res.msg, title);
                    break;
            }
        }).catch(e => {
            Helpers.alertX("发生意外错误！", title);
        });
    },
    // 4
    sidebarTheArticle_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
            collapsed: true,
            data: [
                {
                    id: "articleid",
                    value: "",
                },
                {
                    id: "articleLike",
                    value: "点赞",
                    icon: "mdi mdi-thumb-up",
                },
                {
                    id: "articleFavorite",
                    value: "收藏",
                    icon: "mdi mdi-heart",
                },
                {
                    id: "articleShare",
                    value: "分享",
                    icon: "mdi mdi-share-variant",
                },
                {
                    id: "articleComment",
                    value: "评论",
                    icon: "mdi mdi-comment-text-multiple",
                },
                {
                    id: "articleKeywords",
                    value: "关键字",
                    icon: "dxi dxi-link-variant",
                },
                {
                    id: "articleModify",
                    value: "修改",
                    icon: "mdi mdi-pencil",
                },
                {
                    type: "spacer"
                },
                {
                    id: "articleDownload",
                    value: "下载",
                    icon: "mdi mdi-download",
                },
            ]
        });
        mysidebar.hide("articleid")
        mysidebar.hide("articleModify")
        return mysidebar;
    },
    sidebarTheArticle_event() {
        var that = this;
        var myevents = this.sidebarTheArticle.events;
        myevents.on("click", function (id) {
            switch (id) {
                case "articleLike":
                    that.sidebarTheArticle.data.getItem(id).icon =
                        (that.sidebarTheArticle.data.getItem(id).icon == "mdi mdi-thumb-up") ?
                            "mdi mdi-thumb-up1" : "mdi mdi-thumb-up"
                    that.sidebarTheArticle.data.getItem(id).value =
                        (that.sidebarTheArticle.data.getItem(id).value == "点赞") ?
                            "取消点赞" : "点赞"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleLike", { articleid: that.gridArticles.selection.getCell().row.id, _token: that.getCSRF() })
                        .then(function (res) {
                            if (res.data == 1) {
                                that.sidebarTheArticle.data.getItem(id).icon = "mdi mdi-thumb-up1"
                                that.sidebarTheArticle.paint();
                            } else {
                                that.sidebarTheArticle.data.getItem(id).icon = "mdi mdi-thumb-up"
                                that.sidebarTheArticle.paint();
                            }
                        })
                    break;
                case "articleFavorite":
                    that.sidebarTheArticle.data.getItem(id).icon =
                        (that.sidebarTheArticle.data.getItem(id).icon == "mdi mdi-heart")
                            ? "mdi mdi-heart"
                            : "mdi mdi-heart-outline";
                    that.sidebarTheArticle.data.getItem(id).value =
                        (that.sidebarTheArticle.data.getItem(id).value == "收藏") ?
                            "取消收藏" : "收藏"
                    that.sidebarTheArticle.paint();
                    AjaxDHX.post("/articleFavorite", { articleid: that.gridArticles.selection.getCell().row.id, _token: that.getCSRF() })
                        .then(function (res) {
                            if (res.data == 1) {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang1"
                                that.sidebarTheArticle.paint();
                                that.gridArticles_reload();
                            } else {
                                that.sidebarTheArticle.data.getItem(id).icon = "iconfont icon-shoucang"
                                that.sidebarTheArticle.paint();
                                that.gridArticles_reload();
                            }
                        })
                    break;
                case "articleShare":
                    break;
                case "articleKeywords":
                    var articleid = that.sidebarTheArticle.data.getItem("articleid").value;
                    that.layoutArticleKeywords_reload()
                    that.popupArticleKeywords.show(document.querySelector("[data-dhx-id=articleKeywords]"), {
                        centering: true,
                        auto: true,
                        mode: "left",
                        indent: 0
                    });
                    that.popupArticleKeywords.hide()
                    break;
                case "articleComment":
                    break;
                case "articleModify":
                    break;
                case "articleDownload":
                    break;
            }
        });
    },
    sidebarTheArticle_reload(articleid) {
        var that = this;
        AjaxDHX.get("/articleProperties", { articleid: articleid })
            .then(function (res) {
                if (res.data['isLike'] == 1) {
                    that.sidebarTheArticle.data.getItem("articleLike").icon = "mdi mdi-thumb-up1"
                    that.sidebarTheArticle.data.getItem("articleLike").value = "取消点赞"
                } else {
                    that.sidebarTheArticle.data.getItem("articleLike").icon = "mdi mdi-thumb-up"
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
    popupArticleKeywords_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleKeywords_event() {

    },
    popupArticleKeywords_reload() {

    },

    popupArticleSubmit_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleSubmit_event() {

    },
    popupArticleSubmit_reload() {

    },

    layoutArticleSubmit_create() {
        var mylayout = new LayoutDHX(null, {
            width: 400,
            height: 600,
            type: "line",
            rows: [
                {
                    //id: "gridArticleCategories",
                    cols: [
                        {
                            id: "treeMyCategories",
                            header: "我的类别",
                        },
                        {
                            id: "treePublicCategories",
                            header: "公共类别",
                        }
                    ]
                },
                {
                    id: "toolbarArticleSubmit",
                    height: 'auto',
                }
            ]
        })
        return mylayout;
    },
    layoutArticleSubmit_event() {

    },
    layoutArticleSubmit_reload() {
        this.toolbarArticleSubmit = this.toolbarArticleSubmit_create()
        this.toolbarArticleSubmit_event()
        this.toolbarArticleSubmit_reload()
        this.layoutArticleSubmit.getCell('toolbarArticleSubmit').attach(this.toolbarArticleSubmit)
        // this.gridArticleCategories = this.gridArticleCategories_create()
        // this.gridArticleCategories_event()
        // this.gridArticleCategories_reload()
        // this.layoutArticleSubmit.getCell('gridArticleCategories').attach(this.gridArticleCategories)
        this.treeMyCategories = this.treeMyCategories_create();
        this.treeMyCategories_event();
        this.treeMyCategories_reload();
        this.treePublicCategories = this.treePublicCategories_create();
        this.treePublicCategories_event();
        this.treePublicCategories_reload();
        this.layoutArticleSubmit.getCell('treeMyCategories').attach(this.treeMyCategories);
        this.layoutArticleSubmit.getCell('treePublicCategories').attach(this.treePublicCategories);
    },
    layoutArticleKeywords_create() {
        var mylayout = new LayoutDHX(null, {
            width: 200,
            height: 300,
            type: "line",
            rows: [
                {
                    id: "toolbarArticleKeywords",
                    height: 'content',
                },
                {
                    id: "gridArticleKeywords"
                },
            ]
        })
        return mylayout;
    },
    layoutArticleKeywords_event() {

    },
    layoutArticleKeywords_reload() {
        this.toolbarArticleKeywords = this.toolbarArticleKeywords_create()
        this.toolbarArticleKeywords_event()
        this.toolbarArticleKeywords_reload()
        this.layoutArticleKeywords.getCell('toolbarArticleKeywords').attach(this.toolbarArticleKeywords)
        this.gridArticleKeywords = this.gridArticleKeywords_create()
        this.gridArticleKeywords_event()
        this.gridArticleKeywords_reload()
        this.layoutArticleKeywords.getCell('gridArticleKeywords').attach(this.gridArticleKeywords)
    },
    toolbarArticleKeywords_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: [
                {
                    id: "new",
                    icon: "dxi dxi-plus",
                    value: "添加",
                    count: 0,
                    size: 'small'
                },
                {
                    type: 'spacer'
                },
                {
                    id: "delete",
                    value: "删除",
                    icon: "dxi dxi-delete",
                    size: 'small'
                },
            ],
        });
        return mytoolbar;
    },
    toolbarArticleKeywords_event() {

    },
    toolbarArticleKeywords_reload() {

    },
    toolbarArticleSubmit_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: [
                {
                    id: "yes",
                    value: "确认",
                    count: 0,
                    size: 'small'
                },
                {
                    type: 'spacer'
                },
                {
                    id: "cancel",
                    value: "取消",
                    size: 'small'
                },
            ],
        });
        return mytoolbar;
    },
    toolbarArticleSubmit_event() {
        var that = this;
        var myevents = this.toolbarArticleSubmit.events;
        myevents.on("click", function (id) {
            switch (id) {
                case 'yes':
                    var articleids = that.getSelectedIds(that.gridArticles);
                    var publicCategoryies = that.treeMyCategories.selection.getId();
                    var myCategories = that.treePublicCategories.selection.getId();

                    var categories = new Array()

                    if (publicCategoryies != null)
                        categories.push(publicCategoryies)
                    if (myCategories != null)
                        categories.push(myCategories)

                    that.articlesSubmit(articleids, categories);
                    break;
                case 'cancel':
                    that.popupArticleSubmit.hide();
                    break;
            }
        })
    },
    toolbarArticleSubmit_reload() {

    },
    gridArticleKeywords_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridArticleKeywords,
            columns: [
                {
                    id: "name",
                    header: [{ text: "关键字", align: "center" }],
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
    gridArticleKeywords_event() {

    },
    gridArticleKeywords_reload() {
        var that = this;
        var articleid = this.sidebarTheArticle.data.getItem("articleid").value;
        AjaxDHX.get("/GridArticleKeywords/action", { articleid: articleid })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridArticleKeywords.parse(res.data)
                        console.log(that.datagridArticleKeywords)
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
    },
    gridArticleCategories_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridArticleCategories,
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
    gridArticleCategories_event() {

    },
    gridArticleCategories_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/ArticleSubmit/GetCategories")
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridArticleCategories.parse(res.data)
                        //console.log(that.datagridArticleKeywords)
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
    },
    treeMyCategories_create() {
        var mytree = new TreeDHX(null, {
            icon: {
                folder: "dxi dxi-view-grid",
                openFolder: "dxi dxi-view-sequential",
                file: "dxi dxi-view-grid"
            },
            template: function (item, isFolder) {
                return item.name;
            },
            data: this.datatreeMyCategories,
        });
        return mytree;
    },
    treeMyCategories_event() {
        var that = this;
        var mytree = this.treeMyCategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (categoryid) {
            mytree.toggle(categoryid);
        });
    },
    treeMyCategories_reload() {
        var that = this;
        AjaxDHX.get("/MineManager/MyCategories/action")
            .then(function (res) {
                switch (res.msgid) {
                    case "success": // 正常获取数据
                        Helpers.messageX(res.msg);
                        that.datatreeMyCategories.parse(res.data);
                        // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                        var sel = that.treeMyCategories.selection.getId(); // 原来选中的节点
                        that.treeMyCategories.selection.remove(); // 清除原来的选中
                        if (sel) {
                            // 否则，选中原来的值
                            that.treeMyCategories.selection.add(sel);
                        } else {
                            // 原来没有选中，则自动选中第1个节点
                            let categoryid = that.datatreeMyCategories.getId(0);
                            that.treeMyCategories.selection.add(categoryid);
                        }
                        break;
                    case "warning": // 获取空数据
                        Helpers.alertX(res.msg);
                        break;
                    case "error": // 获取空数据
                        Helpers.alertX(res.msg);
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    treePublicCategories_create() {
        var mytree = new TreeDHX(null, {
            icon: {
                folder: "dxi dxi-view-grid",
                openFolder: "dxi dxi-view-sequential",
                file: "dxi dxi-view-grid"
            },
            template: function (item, isFolder) {
                return item.name;
            },
            data: this.datatreePublicCategories,
        });
        return mytree;
    },
    treePublicCategories_event() {
        var that = this;
        var mytree = this.treePublicCategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (categoryid) {
            mytree.toggle(categoryid);
        });
    },
    treePublicCategories_reload() {
        var that = this;
        AjaxDHX.get("/CategoriesManager/datatreeFullcategories")
            .then(function (res) {
                switch (res.type) {
                    case "success": // 正常获取数据
                        Helpers.messageX(res.msg);
                        that.datatreePublicCategories.parse(res.data);
                        // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                        var sel = that.treePublicCategories.selection.getId(); // 原来选中的节点
                        that.treePublicCategories.selection.remove(); // 清除原来的选中
                        if (sel) {
                            // 否则，选中原来的值
                            that.treePublicCategories.selection.add(sel);
                        } else {
                            // 原来没有选中，则自动选中第1个节点
                            let categoryid = that.datatreePublicCategories.getId(0);
                            that.treePublicCategories.selection.add(categoryid);
                        }
                        break;
                    case "warning": // 获取空数据
                        Helpers.alertX(res.msg);
                        break;
                    case "error": // 获取空数据
                        Helpers.alertX(res.msg);
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    htmlTheArticle_create() { },
    htmlTheArticle_event() { },
    htmlTheArticle_reload(articleid) {
        var that = this;
        that.layoutMineArticles.getCell("htmlTheArticle").attachHTML("")
        this.sidebarTheArticle.data.getItem("articleid").value = articleid;
        AjaxDHX.get("/DiscoveryManager/HtmlTheArticle/action", {
            articleid: articleid
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    var barinfo = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
                        "<tr>" +
                        "<td><i class='mdi mdi-account'></i> " + res.data.creatorrealname + "</td>" +
                        "<td><i class='mdi mdi-clock-time-three'></i> " + dayjs.unix(res.data.createtime).fromNow() + "</td>" +
                        "<td><i class='mdi mdi-thumb-up'></i> " + res.data.likes + "</td>" +
                        "<td><i class='mdi mdi-comment-quote'></i> " + res.data.cites + "</td>" +
                        "<td><i class='mdi mdi-comment-text-multiple'></i> " + res.data.comments + "</td>" +
                        "</tr></table></div>";

                    // 使用正则表达式提取出$$包裹的数学公式
                    // var regex = /\$\$(.*?)\$\$/g;
                    // var matches = res.data.content.match(regex);
                    // var renderedContent = res.data.content;

                    // 渲染$$包裹的数学公式为行间公式
                    // if (matches) {
                    //     matches.forEach(function (match) {
                    //         var math = match.slice(2, -2); // 去除$$包裹
                    //         var renderedMath = "<div class='katex-display'>" + katex.renderToString(math, { throwOnError: false }) + "</div>";
                    //         renderedContent = renderedContent.replace(match, renderedMath);
                    //     });
                    // }

                    // 使用正则表达式提取出$包裹的数学公式
                    // regex = /\$(.*?)\$/g;
                    // matches = renderedContent.match(regex);

                    // 渲染$包裹的数学公式为行内公式
                    // if (matches) {
                    //     matches.forEach(function (match) {
                    //         var math = match.slice(1, -1); // 去除$包裹
                    //         var renderedMath = "<span class='katex-inline'>" + katex.renderToString(math, { throwOnError: false }) + "</span>";
                    //         renderedContent = renderedContent.replace(match, renderedMath);
                    //     });
                    // }

                    var html = "<div class='mine-article'><div class='title'>" + marked.parse(res.data.title) + "</div>" +
                        "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                        "<div class='lookup'>" + marked.parse(res.data.content) + "</div></div>";
                    // 添加行号（在attachHTML前）
                    var module = document.createElement("div");
                    module.innerHTML = html;
                    var blocks = module.querySelectorAll('pre code');
                    blocks.forEach((block) => {
                        hljs.highlightElement(block);
                        block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                        block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
                    });
                    that.layoutMineArticles.getCell("htmlTheArticle").attachHTML(module.innerHTML);
                    // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
                    AwaitRedrawDHX().then(function () {
                        var module = document.getElementsByClassName("mine-article")[0];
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
    articlesDelete(articleids) {
        var that = this;
        AjaxDHX.delete("/MineManager/ArticlesDelete/action", {
            articleids: articleids,
            _token: that.getCSRF(),
        }).then(function (res) {
            that.datagridArticles.remove(articleids)
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
    },
    articlesSubmit(articleids, categories) {
        var that = this;
        AjaxDHX.post("/MineManager/ArticleSubmit/action", {
            categories: categories,
            articleids: articleids,
            _token: that.getCSRF()
        })
            .then(function (res) {
                MessageDHX({
                    text: res.msg,
                    expire: 1000
                })
                that.gridArticles_reload();
            })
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

export {
    LayoutMineArticles
}
