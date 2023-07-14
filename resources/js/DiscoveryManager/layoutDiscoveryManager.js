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

    //页面调整后新的模块在这，之后在调整
    toolbarDiscovery: null,
    layoutBrowse: null,
    datatoolbarDiscovery: new TreeCollection(),
    gridArticles: null,
    datagridArticles: new DataCollection(),
    paginationArticles: null,

    popupAlbumArticle: null,
    layoutAlbumArticle: null,

    gridAlbumArticle: null,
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
                    header: "浏览",
                    id: "layoutBrowse",
                    resizable: true,
                    collapsable: true,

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
        var that = this
        this.layoutDiscoveryManager.getCell("layoutBrowse").events.on("afterCollapse", function () {
            that.layoutDiscoveryManager.getCell("layoutBrowse").config.full = true;
            that.layoutDiscoveryManager.getCell("layoutBrowse").paint();
        })
        this.layoutDiscoveryManager.getCell("layoutBrowse").events.on("afterExpand", function () {
            that.layoutDiscoveryManager.getCell("layoutBrowse").config.full = false;
            that.layoutDiscoveryManager.getCell("layoutBrowse").paint();
        })
    },
    layoutDiscoveryManager_reload() {
        // 1.1 tabbarRanks
        this.layoutBrowse = this.layoutBrowse_create();
        this.layoutBrowse_event();
        this.layoutBrowse_reload();

        this.layoutDiscoveryManager
            .getCell("layoutBrowse")
            .attach(this.layoutBrowse);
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
        var that = this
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
        myevents.on("inputChange", function (id, keywords) {
            if (id == "keywords") {
                var criteria = "latest";
                if (that.toolbarDiscovery.getState("latest")) {
                    criteria = "latest"
                } else if (that.toolbarDiscovery.getState("like")) {
                    criteria = "like"
                } else if (that.toolbarDiscovery.getState("cite")) {
                    criteria = "cite"
                } else if (that.toolbarDiscovery.getState("read")) {
                    criteria = "read"
                } else if (that.toolbarDiscovery.getState("comment")) {
                    criteria = "comment"
                }
                that.gridArticles_reload(criteria);
            }
        });
        myevents.on("click", function (id) {
            if (id == "clear") {
                this.setState({ search: "" });
                that.gridArticles_reload(criteria);
            }
            if (id == "latest" || id == "like" || id == "cite" || id == "read" || id == "comment") {
                var criteria = id;
                that.gridArticles_reload(criteria);
            }
            if (id == "collapse") {
                that.layoutDiscoveryManager.getCell("layoutBrowse").config.collapsable = true
                that.layoutDiscoveryManager.getCell("layoutBrowse").collapse()
            }
        });
    },
    toolbarDiscovery_reload() {
        var mydata = [
            {
                type: "title",
                icon: "<i id='myalbum_detail', class='dxi dxi-view-sequential'></i>",
                value: ""
            },
            {
                id: "latest",
                type: "navItem",
                value: "最新",
                html: '<span class="mdi mdi-new-box"></span>',
                twoState: true, active: false
            },
            {
                id: "like",
                type: "navItem",
                value: "最多点赞",
                html: '<span class="mdi mdi-thumb-up"></span>',
                tooltip: "最多点赞",
                twoState: true, active: false
            },
            {
                id: "cite",
                type: "navItem",
                value: "最多收藏",
                tooltip: "最多收藏",
                html: '<span class="mdi mdi-message-star"></span>',
                twoState: true, active: false
            },
            {
                id: "read",
                type: "navItem",
                value: "最多阅读",
                tooltip: "最多阅读",
                html: '<span class="mdi mdi-clipboard-search"></span>',
                twoState: true, active: false
            },
            {
                id: "comment",
                type: "navItem",
                value: "最多评论",
                tooltip: "最多评论",
                html: '<span class="mdi mdi-comment"></span>',
                twoState: true, active: false
            },
            {
                id: "keywords",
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
                id: "collapse",
                type: "button",
                value: "收起",
                html: '<span class="mdi mdi-arrow-left"></span>'
            },
        ]
        this.datatoolbarDiscovery.parse(mydata);
    },
    getInputValue_toolbarDiscovery() {
        return Helpers.getInputValue_toolbar(this.toolbarDiscovery, "keywords");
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
                        if (row.title) {
                            return row.title;
                        }
                        else if (row.name) {
                            return row.name;
                        }
                    },
                },
                {
                    autoWidth: true,
                    id: "type",
                    width: 30,
                    header: [{ text: "类型", align: "left" }],
                    align: "right",
                    template: function (text, row, col) {
                        if (row.title) {
                            return '<span class="mdi mdi-book"></span>';
                        } else {
                            return '<span class="mdi mdi-book-multiple"></span>';
                        }
                    },
                    tooltipTemplate: function (value, row, col) {
                        if (row.title) {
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
            if (row.title)
                that.articlePreview(that.gridArticles, row.id)
            else if (row.name) {
                that.albumPreview(that.gridArticles, row.id)
            }
        });
    },
    gridArticles_reload(criteria) {
        var that = this;
        var keywords = this.getInputValue_toolbarDiscovery();
        AjaxDHX.get("/DiscoveryManager/GridArticlesLoad/action", {
            criteria: criteria,
            keywords: keywords,
        }).then(function (res) {
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
                    let selectedIds = that.getSelectedIds_gridArticles(); // 假设原来有选中行
                    that.gridArticles.data.parse(res.data);
                    if (keywords.length == 0 && selectedIds.length > 0) { // 如果原来有选中行，则仍然选中这些行
                        that.selectRows_gridArticles(selectedIds);
                    }
                    if (keywords.length == 0 && that.getSelectedIds_gridArticles().length == 0) { // 虽然尝试选中，但如果实际没有选中行，则选中默认行
                        that.selectDefaultRows_gridArticles();
                    }
                    break;
                case "warning":
                    Helpers.alertX(res.msg);
                    break;
                case "error":
                    Helpers.alertX(res.msg);
                    break;
            }
        });
        AjaxDHX.get("/DiscoveryManager/GridAlbum/action",
            {
                criteria: criteria
            }).then(function (res) {
                switch (res.type) {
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
    getSelectedIds() {
        return Helpers.getSelectedIds_grid(this.gridArticles);
    },
    selectRows_gridArticles(rowids) {
        Helpers.selectRows_grid(this.gridArticles, rowids);
    },
    paginationArticles_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridArticles.data
        });
        var pageHeight = window.innerHeight;
        var itemHeight = 40;
        var itemsPerPage = Math.floor(pageHeight / itemHeight);
        mypagination.setPageSize(itemsPerPage);
        return mypagination;
    },
    paginationArticles_event() {

    },
    paginationArticles_reload() {

    },
    selectDefaultRows_gridArticlesLatest() {
        Helpers.selectDefaultRows_grid(this.gridArticlesLatest, this.datagridArticlesLatest);
    },
    getSelectedIds_gridArticles() {
        return Helpers.getSelectedIds_grid(this.gridArticles);
    },
    selectDefaultRows_gridArticles() {
        Helpers.selectDefaultRows_grid(this.gridArticles, this.datagridArticles);
    },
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
            .then(function (res) {
                switch (res.type) {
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
                        for (var i = 0; i < res.data.articles.length; i++) {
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
                                '</div>' + "<div id='logo" + "" + i + "" + "'>返回顶部</div><style>#logo" + "" + i + "" + "{\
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
                            "<div class='catalog'>" + marked.parse(catalog) + "</div></div>";
                        html = html + album_content;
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
                            for (var i = 0; i < res.data.articles.length; i++) {
                                (function (num) {
                                    var t = "logo" + "" + i;
                                    var toTop = document.getElementById(t);
                                    toTop.addEventListener('click', () => {
                                        var height = toTop.getBoundingClientRect().top;
                                        document.getElementById('Top').scrollIntoView(false);
                                        t = setInterval(() => {
                                            height -= 50;
                                            if (height > 0) {
                                                window.scrollTo(0, height);
                                            } else {
                                                window.scrollTo(0, 0);
                                                clearInterval(t);
                                            }
                                        }, 10);
                                    }, true)
                                })(i);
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
            rows: [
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
                switch (res.type) {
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
    OneGateEnable(id) {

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
